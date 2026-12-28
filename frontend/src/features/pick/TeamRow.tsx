import { ArrowLeftRight, Flame, UserRound, UsersRound, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { HeroAvatar } from "../../components/HeroAvatar";
import { RoleIcon } from "../../components/RoleIcon";
import { Badge } from "../../components/ui/Badge";
import { ROLE_TEXT } from "../../components/ui/misc";
import type { Comp, Hero, Player, Role } from "../../lib/api";
import { cn } from "../../lib/cn";
import type { Slot, Team } from "./board";

interface Props {
  team: Team;
  slots: Slot[];
  byId: Map<string, Hero>;
  players: Player[];
  me: Player | null;
  /** 골라 둔 칸 */
  focusId: string | null;
  /** 바꿀 칸을 기다리는 역할 (그 역할 칸을 강조) */
  askRole: Role | null;
  onSlot: (slot: Slot) => void;
  onClearSlot: (slot: Slot) => void;
  /** 붙어 있는 같은 역할 두 칸을 맞바꾼다 (게임 화면 순서에 맞추기) */
  onSwap: (a: Slot, b: Slot) => void;
  /** 상대 칸: 위험 플레이어 표시 켜기/끄기 */
  onThreat?: (slot: Slot) => void;
  /** 이 팀의 조합 유형 (2명 이상 정해졌을 때) */
  comp?: Comp | null;
}

/**
 * 한 팀의 칸을 가로 한 줄로. 영웅 입력은 아래 입력판에서 하고,
 * 칸을 누르면 그 칸을 골라 둔다(교체할 때). ×로 바로 비운다.
 */
export function TeamRow({
  team,
  slots,
  byId,
  players,
  me,
  focusId,
  askRole,
  onSlot,
  onClearSlot,
  onSwap,
  onThreat,
  comp,
}: Props) {
  const { t } = useTranslation();
  const ally = team === "allies";
  return (
    <section
      aria-label={t(`pick.${team}`)}
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-2.5",
        ally ? "border-ally/25 bg-ally-soft/25" : "border-enemy/25 bg-enemy-soft/25",
      )}
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h2 className={cn("flex items-center gap-1.5 text-xs font-bold tracking-tight sm:text-sm", ally ? "text-ally" : "text-enemy")}>
          {ally ? <UsersRound className="size-4" /> : <UserRound className="size-4" />}
          {t(`pick.${team}`)}
          {/* 조합 유형: 자리는 늘 잡아 둔다 (나타날 때 줄이 흔들리지 않게) */}
          <span
            className={cn(
              "ml-1 rounded-md border px-1.5 text-[11px] leading-5 font-semibold",
              comp
                ? ally
                  ? "border-ally/30 bg-surface text-text"
                  : "border-enemy/30 bg-surface text-text"
                : "invisible",
            )}
            title={t("comps.label")}
          >
            {comp ? t(`comps.${comp}`) : "-"}
          </span>
        </h2>
        <span className="text-[11px] font-semibold text-muted tabular-nums">
          {slots.filter((s) => s.hero).length}/{slots.length}
        </span>
      </div>
      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))` }}>
        {slots.map((s, i) => {
          const next = slots[i + 1];
          const swappable = next && next.role === s.role && (s.hero || next.hero || s.isMe || next.isMe || s.playerId !== null || next.playerId !== null);
          const hero = s.hero ? byId.get(s.hero) : undefined;
          const player = s.isMe ? me : players.find((p) => p.id === s.playerId);
          const role = s.role ?? hero?.role ?? s.wantRole ?? null;
          const asked = askRole !== null && s.role === askRole;
          return (
            <li
              key={s.id}
              className={cn(
                "relative flex flex-col rounded-lg border bg-surface transition-colors duration-150",
                s.isMe
                  ? "border-accent bg-accent-soft/20"
                  : player
                    ? "border-ally/70"
                    : s.threat
                      ? "border-bad/80 bg-enemy-soft/70"
                      : "border-border hover:border-muted/50",
                focusId === s.id && "ring-2 ring-accent",
                asked && "animate-pulse ring-2 ring-accent",
              )}
            >
              {/* 윗줄 유틸리티 바: 역할 · 사람/위험 · 비우기 (이웃 칸과 겹치지 않게 카드 안쪽에 정렬) */}
              <div className="flex h-6 items-center justify-between gap-1 px-1.5 pt-1">
                <RoleIcon role={role} className={cn("size-3.5 shrink-0", role ? ROLE_TEXT[role] : "text-muted")} />
                <div className="flex min-w-0 items-center gap-0.5">
                  {(s.isMe || player) && (
                    <Badge tone={s.isMe ? "solid" : "ally"} size="xs" className="min-w-0 truncate leading-4">
                      {s.isMe ? t("pick.me") : player!.name}
                    </Badge>
                  )}
                  {onThreat && hero && (
                    <button
                      type="button"
                      aria-pressed={!!s.threat}
                      onClick={() => onThreat(s)}
                      aria-label={s.threat ? t("pick.unmarkThreat") : t("pick.markThreat")}
                      title={s.threat ? t("pick.unmarkThreat") : t("pick.markThreat")}
                      className={cn(
                        "flex size-5 items-center justify-center rounded-md transition-colors duration-150",
                        s.threat ? "bg-bad text-white" : "text-muted hover:bg-surface-2 hover:text-bad",
                      )}
                    >
                      <Flame className="size-3" />
                    </button>
                  )}
                  {hero && (
                    <button
                      type="button"
                      onClick={() => onClearSlot(s)}
                      aria-label={t("pick.clearSlot")}
                      title={t("pick.clearSlot")}
                      className="flex size-5 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-bad"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSlot(s)}
                aria-pressed={focusId === s.id}
                title={asked ? t("input.replaceHere") : t("input.slotHint")}
                className="flex w-full flex-col items-center gap-1 px-1.5 pt-0.5 pb-2"
              >
                {hero ? (
                  <HeroAvatar hero={hero} size="sm" className={cn(s.threat && "ring-1 ring-bad/70")} />
                ) : (
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-lg border border-dashed text-sm font-medium",
                      s.isMe ? "border-accent/60 text-accent" : "border-border text-muted",
                    )}
                  >
                    +
                  </span>
                )}
                <span className={cn("w-full truncate text-center text-[11px] leading-4 font-medium", !hero && "text-muted")}>
                  {hero?.name ?? (s.role ? t(`roles.${s.role}`) : t("pick.anyRole"))}
                </span>
              </button>
              {swappable && (
                <button
                  type="button"
                  onClick={() => onSwap(s, next)}
                  aria-label={t("pick.swapSlots")}
                  title={t("pick.swapSlots")}
                  className="absolute top-1/2 -right-[0.7rem] z-10 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-muted shadow-sm transition-colors duration-150 hover:border-muted hover:text-text"
                >
                  <ArrowLeftRight className="size-2.5" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
