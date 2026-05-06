export default function StepIndicator({ step }) {
  return (
    <div className="flex justify-center gap-2 mt-4 mb-6">
      {[1, 2, 3].map((s) => (
        <div
          key={s}
          className={`h-2 w-12 rounded-full ${
            s === step ? "bg-[#8b2942]" : "bg-[#e5ddd5]"
          }`}
        />
      ))}
    </div>
  );
}