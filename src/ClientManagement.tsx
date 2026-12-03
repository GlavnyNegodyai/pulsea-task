import { useState } from "react";
import GuestCard from "./GuestCard";
import { useGuestStore } from "./store/clientManagementStore";

export default function ClientManagement() {
  const guests = useGuestStore((state) => state.guests);
  const searchGuests = useGuestStore((state) => state.searchGuests);
  const [query, setQuery] = useState("");

  const guestList = query ? searchGuests(query) : guests;

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-[#131d2c]">
        Клиенты фитнес-клуба
      </h1>

      <section className="mt-6">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по имени или номеру телефона..."
          aria-label="Поиск клиента"
          className="w-full rounded-xl border border-[#131d2c]/15 bg-white px-4 py-3 text-[#131d2c] placeholder:text-[#131d2c]/40 outline-none transition focus:border-[#bcde5d] focus:ring-2 focus:ring-[#bcde5d]/30"
        />
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-[#131d2c]">
          Список клиентов
        </h2>

        <ul className="space-y-4">
          {guestList.map((guest) => (
            <GuestCard key={guest.id} guest={guest} />
          ))}
        </ul>
      </section>
    </>
  );
}