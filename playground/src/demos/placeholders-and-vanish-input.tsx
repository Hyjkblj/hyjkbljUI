import { PlaceholdersAndVanishInput } from "@registry/placeholders-and-vanish-input/placeholders-and-vanish-input";

const PLACEHOLDERS = [
  "What's the first rule of Fight Club?",
  "Who is Tyler Durden?",
  "Where is Andrew Laeddis Hiding?",
  "Write a Javascript method to reverse a string",
  "How to assemble your own PC?",
];

export function PlaceholdersAndVanishInputDemo() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-6 px-4 py-16">
      <h2 className="text-center text-xl text-black sm:text-4xl dark:text-white">
        Ask Aceternity UI Anything
      </h2>
      <PlaceholdersAndVanishInput
        placeholders={PLACEHOLDERS}
        onChange={(e) => console.log(e.target.value)}
        onSubmit={(e) => {
          e.preventDefault();
          console.log("submitted");
        }}
      />
      <p className="max-w-md text-center text-xs leading-relaxed text-neutral-500">
        占位文字每隔几秒轮换；输入时文字会从画布上逐字消失，按回车提交后整个表单收起并清空。
      </p>
    </div>
  );
}
