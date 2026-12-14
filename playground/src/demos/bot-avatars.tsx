import { BotAvatars } from "@registry/bot-avatars/BotAvatars";

export function BotAvatarsDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-4 px-4 py-8">
      <div className="h-[560px] w-full max-w-[1080px] overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <BotAvatars />
      </div>
      <p className="max-w-xl text-center text-xs text-neutral-500">
        十八个智能体头像会跟着光标张望；切到「工作」它们就低头忙，切到「睡眠」眼皮合上、头也歪一点。
        造型、材质、状态各有六/三/三种，网格随宽度重排。
      </p>
    </div>
  );
}
