import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";
import Product from "@/server/models/Product";
import User from "@/server/models/User";

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

        if (!userId) {
            return NextResponse.json({ error: "Missing userId" }, { status: 400 });
        }

        await connectDB();

        // 1. Fetch User Data (for wishlist)
        const user = await User.findById(userId).lean();
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // 2. Fetch User's Orders
        const orders = await Order.find({ firebaseUID: user.firebaseUID }).lean();

        // 3. Aggregate Impact Metrics
        const uniqueArtisans = new Set();
        let totalSpent = 0;
        const categoryMap = {}; // { "Wood Carving": 5000, "Apparel": 2000 }
        let totalSavings = 0;

        // To calculate savings accurately, we need `comparePrice` from the actual Product documents
        // We'll collect all product IDs from orders to fetch them once.
        const productIdsInOrders = new Set();

        orders.forEach(order => {
            totalSpent += (order.subtotal || 0);

            order.items?.forEach(item => {
                if (item.artisanId) {
                    uniqueArtisans.add(item.artisanId.toString());
                }

                // We don't store category in OrderItem currently, so we'll estimate or fetch from Product later.
                // But we do have product IDs. Let's collect them.
                if (item.id) {
                    productIdsInOrders.add(item.id);
                }
            });
        });

        // Fetch the actual products to get their categories and comparePrices for historical savings calculation.
        // Note: If a product is deleted, we might lose this historical category/savings data.
        const productsInOrders = await Product.find({
            _id: { $in: Array.from(productIdsInOrders) }
        }).lean();

        const productLookup = {};
        productsInOrders.forEach(p => {
            productLookup[p._id.toString()] = p;
        });

        // Second pass through orders to calculate savings and categories using the lookup
        orders.forEach(order => {
            order.items?.forEach(item => {
                const product = productLookup[item.id?.toString()];
                if (product) {
                    // Category Distribution
                    const cat = product.category || "Uncategorized";
                    const itemTotal = item.price * item.qty;
                    categoryMap[cat] = (categoryMap[cat] || 0) + itemTotal;

                    // Savings Calculation
                    if (product.comparePrice > product.price) {
                        const savedPerItem = product.comparePrice - product.price;
                        totalSavings += (savedPerItem * item.qty);
                    }
                } else {
                    // If product was deleted, fallback to unknown
                    categoryMap["Unknown"] = (categoryMap["Unknown"] || 0) + (item.price * item.qty);
                }
            });
        });

        // Format Category Data for Recharts
        const categoryData = Object.entries(categoryMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value); // Sort descending


        // 4. Spending Over Time (Last 6 Months)
        const monthlySpendingMap = {};
        const now = new Date();

        // Initialize last 6 months to 0
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthKey = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
            monthlySpendingMap[monthKey] = 0;
        }

        orders.forEach(order => {
            const orderDate = new Date(order.createdAt || order.date);
            const monthKey = orderDate.toLocaleString('en-US', { month: 'short', year: 'numeric' });

            // Only add if it's within the map (last 6 months) to ignore old outlier data in the chart
            if (monthlySpendingMap[monthKey] !== undefined) {
                monthlySpendingMap[monthKey] += (order.subtotal || 0);
            }
        });

        const spendingData = Object.entries(monthlySpendingMap).map(([month, spent]) => ({
            month,
            spent
        }));

        // 5. AOV (Average Order Value)
        const avgOrderValue = orders.length > 0 ? totalSpent / orders.length : 0;

        // 6. Wishlist Analysis
        let wishlistValue = 0;
        let lowStockCount = 0;
        const priceDropAlerts = [];

        if (user.wishlist && user.wishlist.length > 0) {
            // user.wishlist structure depends on implementation. Assuming array of product IDs or objects with _id.
            const wishlistIds = user.wishlist.map(w => typeof w === 'object' ? w._id : w);

            const wishlistProducts = await Product.find({
                _id: { $in: wishlistIds }
            }).lean();

            wishlistProducts.forEach(product => {
                wishlistValue += product.price;

                if (product.stock !== undefined && product.stock <= 5 && product.stock > 0) {
                    lowStockCount++;
                }

                if (product.comparePrice > product.price) {
                    priceDropAlerts.push({
                        _id: product._id,
                        name: product.name,
                        price: product.price,
                        comparePrice: product.comparePrice
                    });
                }
            });
        }

        // 7. Loyalty Points (Example logic: 1 point per 100 Rs spent)
        const loyaltyPoints = Math.floor(totalSpent / 100);

        return NextResponse.json({
            impact: {
                uniqueArtisans: uniqueArtisans.size,
                totalContribution: totalSpent,
                favoriteCategory: categoryData.length > 0 ? categoryData[0].name : "None",
            },
            spending: {
                totalSpent,
                avgOrderValue,
                spendingData, // Array for LineChart
                categoryData, // Array for Pie/BarChart
            },
            savings: {
                totalSavings,
                loyaltyPoints
            },
            wishlist: {
                totalValue: wishlistValue,
                lowStockCount,
                priceDropAlerts
            }
        });

    } catch (err) {
        console.error("Customer Analytics Error:", err);
        return NextResponse.json(
            { error: "Failed to fetch customer analytics" },
            { status: 500 }
        );
    }
}
