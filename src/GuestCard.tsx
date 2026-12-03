import type { Guest, Plan } from "./store/clientManagementStore";
import { useState } from "react";
import {
  usePlansStore,
  checkMembershipStatus,
  useGuestStore,
  getISODate,
} from "./store/clientManagementStore";

export default function GuestCard({ guest }: { guest: Guest }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<Plan | null>();
  const plans = usePlansStore((state) => state.plans);
  const getPlanById = usePlansStore((state) => state.getPlanById);
  const setGuestPlan = useGuestStore((state) => state.setGuestPlan);
  const recordGuestVisit = useGuestStore((state) => state.recordGuestVisit);
  const membershipStatus = checkMembershipStatus(guest);

  return (
    <li className="w-full rounded-xl border border-[#131d2c]/15 bg-white px-4 py-3 text-[#131d2c] outline-none transition">
      <section
        className={`mb-6 flex items-center justify-between ${isExpanded ? `pb-5 border-b border-[#131d2c]/10` : `pb-0`}`}
      >
        <div>
          <h3 className="text-xl font-bold text-[#131d2c]">{guest.name}</h3>
          <p className="mt-1 text-sm text-[#131d2c]/55">
            Телефон: {guest.phone}
          </p>
        </div>

        <button
          type="button"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#131d2c]/5 text-[#131d2c] transition hover:bg-[#131d2c]/10 ${isExpanded && `rotate-180`}`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <svg
            className="h-5 w-5 rotate-180"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </section>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <section className="mb-6 border-b border-[#131d2c]/10 pb-5">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#131d2c]/50">
            Абонемент
          </h4>
          {guest.membership ? (
            <>
              <p className="mb-2 text-[#131d2c]">
                Статус абонемента:{" "}
                {!guest.membership
                  ? ""
                  : membershipStatus
                    ? "Активен"
                    : guest.membership?.visitsLeft !== null &&
                        guest.membership?.visitsLeft <= 0
                      ? "Занятия закончились"
                      : guest.membership.endDate < getISODate()
                        ? "Истёк"
                        : ""}
              </p>
              <p className="mb-2 text-[#131d2c]">
                Тариф: {getPlanById(guest.membership.planId)?.title ?? ""}
              </p>
              <p className="mb-2 text-[#131d2c]">
                Дата окончания:{" "}
                <span className={`${membershipStatus && ``}`}>
                  {guest.membership.endDate}
                </span>
              </p>
              {guest.membership.visitsLeft && (
                <p className="text-[#131d2c]">
                  Остаток занятий: {guest.membership.visitsLeft}
                </p>
              )}
            </>
          ) : (
            <p>Нет абонемента</p>
          )}
        </section>

        <section className="mb-6 border-b border-[#131d2c]/10 pb-5">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#131d2c]/50">
            Посещение
          </h4>

          <button
            type="button"
            disabled={!membershipStatus}
            className="rounded-lg bg-[#bcde5d] px-5 py-3 font-bold text-[#131d2c] transition hover:bg-[#a9cb49] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#131d2c]/10 disabled:text-[#131d2c]/40 disabled:active:scale-100"
            onClick={() => recordGuestVisit(guest.id)}
          >
            Отметить посещение
          </button>
        </section>

        <section className="mb-6 border-b border-[#131d2c]/10 pb-5">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#131d2c]/50">
            История посещений
          </h4>

          <ul className="space-y-2">
            {guest.visits.toReversed().map((visit: any) => {
              return (
                <li className="rounded-lg bg-[#ededed] px-4 py-2 text-sm text-[#131d2c]">
                  {visit}
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#131d2c]/50">
            Продажа абонемента
          </h4>

          <select
            name="plans"
            disabled={membershipStatus}
            className="w-full rounded-lg border border-[#131d2c]/15 bg-[#ededed] px-4 py-3 text-sm text-[#131d2c] outline-none focus:border-[#bcde5d] focus:ring-2 focus:ring-[#bcde5d]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:bg-[#131d2c]/10 disabled:border-[#131d2c]/5"
            onChange={(e) =>
              setCurrentPlan(getPlanById(Number(e.target.value)))
            }
          >
            <option value="">Выберите тариф</option>
            {plans.map((plan: any) => {
              return (
                <option key={plan.id} value={plan.id}>
                  {plan.title}
                </option>
              );
            })}
          </select>

          {currentPlan && (
            <>
              <p className="mt-4 text-2xl font-extrabold tracking-tight text-[#131d2c] transition">
                {currentPlan?.price}
                <span className="text-sm font-semibold text-[#131d2c]/60">
                  &nbsp;руб.
                </span>
              </p>
              <p className="mt-1 inline-flex rounded-md bg-[#bcde5d]/30 px-2 py-1 text-xs font-semibold text-[#131d2c] transition">
                Срок действия: {currentPlan?.days} дней
              </p>
            </>
          )}

          <button
            type="button"
            disabled={membershipStatus || !currentPlan}
            className={`block mt-4 rounded-lg px-6 py-3 font-bold text-white disabled:cursor-not-allowed ${!membershipStatus && currentPlan ? `bg-[#eb5728]` : `bg-[#131d2c] opacity-40`}`}
            onClick={() => {
              currentPlan && setGuestPlan(guest.id, currentPlan);
            }}
          >
            Продать
          </button>
        </section>
      </div>
    </li>
  );
}
