import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Membership = {
  planId: number;
  endDate: string;
  visitsLeft: number | null;
};

export type Plan = {
  id: number;
  title: string;
  visits: number | null;
  days: number;
  price: number;
};

export type Guest = {
  id: number;
  name: string;
  phone: string;
  membership: Membership | null;
  visits: string[];
};

type PlansStore = {
  plans: Plan[];
  getPlanById: (id: number) => Plan | undefined;
};

type GuestStore = {
  guests: Guest[];
  setGuestPlan: (guestId: number, plan: Plan) => void;
  recordGuestVisit: (guestId: number) => void;
  searchGuests: (query: string) => Guest[];
};

export function getISODate(days?: number) {
  let today = new Date();
  today.setDate(today.getDate() + (days ? days : 0));
  const newDate = today.toISOString().slice(0, 10);
  return newDate;
}

export function checkMembershipStatus(guest: Guest) {
  return guest.membership
    ? guest.membership.visitsLeft === null || guest.membership.visitsLeft > 0
      ? guest.membership.endDate >= getISODate()
        ? true
        : false
      : false
    : false;
}

const INITIAL_PLANS = [
  { id: 1, title: "Разовое", visits: 1, days: 7, price: 1000 },
  { id: 2, title: "8 занятий", visits: 8, days: 30, price: 6000 },
  { id: 3, title: "Безлимит", visits: null, days: 30, price: 9000 },
];

const INITIAL_GUESTS = [
  {
    id: 1,
    name: "Анна Смирнова",
    phone: "+7 900 111-22-33",
    membership: { planId: 2, endDate: "2026-12-31", visitsLeft: 3 },
    visits: ["2026-11-10", "2026-11-14"],
  },
  {
    id: 2,
    name: "Олег Петров",
    phone: "+7 900 222-33-44",
    membership: { planId: 3, endDate: "2026-11-01", visitsLeft: null },
    visits: ["2026-10-20"],
  },
  {
    id: 3,
    name: "Мария Иванова",
    phone: "+7 900 333-44-55",
    membership: { planId: 2, endDate: "2026-12-20", visitsLeft: 0 },
    visits: [],
  },
  {
    id: 4,
    name: "Игорь Ким",
    phone: "+7 900 444-55-66",
    membership: null,
    visits: [],
  },
  {
    id: 5,
    name: "Елена Орлова",
    phone: "+7 900 555-66-77",
    membership: { planId: 3, endDate: "2026-12-15", visitsLeft: null },
    visits: ["2026-11-12", "2026-11-15", "2026-11-17"],
  },
];

export const usePlansStore = create<PlansStore>((_set, get) => ({
  plans: INITIAL_PLANS,

  getPlanById: (id: number) => get().plans.find((plan) => plan.id === id),
}));

export const useGuestStore = create<GuestStore>()(
  persist(
    (set, get) => ({
      guests: INITIAL_GUESTS,
      setGuestPlan: (guestId, plan) =>
        set((state) => {
          const updatedGuests = state.guests.map((guest) => {
            if (guest.id === guestId) {
              const newEndDate = getISODate(plan.days);
              return {
                ...guest,
                membership: {
                  planId: plan.id,
                  visitsLeft: plan.visits,
                  endDate: newEndDate,
                },
              };
            }
            return guest;
          });
          return { guests: updatedGuests };
        }),
      recordGuestVisit: (guestId) =>
        set((state) => {
          const updatedGuests = state.guests.map((guest) => {
            if (guest.id === guestId && checkMembershipStatus(guest)) {
              const membership = guest.membership!;

              const newVisitsLeft =
                membership.visitsLeft !== null
                  ? membership.visitsLeft - 1
                  : null;

              return {
                ...guest,
                membership: {
                  ...membership,
                  visitsLeft: newVisitsLeft,
                },
                visits: [...guest.visits, getISODate()],
              };
            }

            return guest;
          });

          return { guests: updatedGuests };
        }),
      searchGuests: (query) => {
        const guests = get().guests;
        const normalizedQuery = query.toLowerCase().trim();
        const normalizedPhone = query.replace(/\D/g, "");

        return guests.filter((guest) => {
          if (guest.name.toLowerCase().includes(normalizedQuery)) {
            return true;
          } else if (
            normalizedPhone.length > 0 &&
            guest.phone.replace(/\D/g, "").includes(normalizedPhone)
          ) {
            return true;
          } else {
            return false;
          }
        });
      },
    }),
    {
      name: "pulsea-guests",
    },
  ),
);
