import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "daybook-entries";

function getLocalDateValue() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function formatDate(dateValue, options = {}) {
  if (!dateValue) return "";
  return new Date(`${dateValue}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    ...options,
  });
}

function LogoMark() {
  return (
    <div className="grid size-10 place-items-center rounded-xl bg-[#344d42] text-[#f4f1e8] shadow-sm">
      <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
        <path d="M5.5 4.5h8.2a4.8 4.8 0 0 1 4.8 4.8v10.2H10a4.5 4.5 0 0 0-4.5 1V4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M5.5 4.5v15M9 8h5.5M9 11.5h6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function IconPlus() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function EntryCard({ entry, onOpen }) {
  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Read ${entry.title}`}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-[#e7e5dc] bg-white text-left shadow-[0_3px_14px_rgba(35,51,45,0.035)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(35,51,45,0.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#526d5e]"
    >
      <div className="relative aspect-[1.55/1] overflow-hidden bg-[#e7e5dc]">
        <img
          src={entry.imageUrl}
          alt=""
          className="size-full object-cover transition duration-500 group-hover:scale-[1.035]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <time
          dateTime={entry.date}
          className="absolute bottom-4 left-4 rounded-full border border-white/40 bg-white/90 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#35463d] uppercase backdrop-blur"
        >
          {formatDate(entry.date, { month: "short", day: "numeric" })}
        </time>
        <span className="absolute right-4 bottom-4 grid size-8 translate-y-2 place-items-center rounded-full bg-white text-[#344d42] opacity-0 shadow transition duration-200 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" className="size-4">
            <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <div className="px-5 pt-4 pb-5 sm:px-6 sm:pt-5">
        <h3 className="line-clamp-1 text-[17px] font-semibold tracking-[-0.025em] text-[#263830]">{entry.title}</h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#849087]">{entry.content}</p>
      </div>
    </article>
  );
}

function ModalFrame({ children, onClose, labelledBy, size = "max-w-xl" }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#17241f]/55 px-4 py-8 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative my-auto w-full ${size} overflow-hidden rounded-3xl border border-white/70 bg-[#fbfaf7] shadow-[0_30px_90px_rgba(11,24,17,0.28)]`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {children}
      </section>
    </div>
  );
}

function CloseButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close dialog"
      className="grid size-10 place-items-center rounded-full border border-[#e5e3da] bg-white/90 text-[#67756c] transition hover:bg-[#eff0e9] hover:text-[#263830]"
    >
      <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
        <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </button>
  );
}

function AddEntryModal({ onClose, onSubmit, message }) {
  return (
    <ModalFrame onClose={onClose} labelledBy="add-entry-title">
      <div className="flex items-start justify-between border-b border-[#e9e7df] px-6 py-5 sm:px-8">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#8a958c] uppercase">A new page</p>
          <h2 id="add-entry-title" className="mt-1 text-2xl font-semibold tracking-[-0.045em] text-[#263830]">Write an entry</h2>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <form onSubmit={onSubmit} className="space-y-5 px-6 py-6 sm:px-8">
        <div>
          <label htmlFor="entry-title" className="mb-2 block text-sm font-medium text-[#44554b]">Title</label>
          <input
            autoFocus
            id="entry-title"
            name="title"
            type="text"
            maxLength="90"
            placeholder="Give today a name"
            required
            className="w-full rounded-xl border border-[#dfdfd5] bg-white px-4 py-3 text-sm text-[#263830] outline-none transition placeholder:text-[#afb5ad] focus:border-[#647e6e] focus:ring-4 focus:ring-[#647e6e]/10"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="entry-date" className="mb-2 block text-sm font-medium text-[#44554b]">Date</label>
            <input
              id="entry-date"
              name="date"
              type="date"
              defaultValue={getLocalDateValue()}
              required
              className="w-full rounded-xl border border-[#dfdfd5] bg-white px-4 py-3 text-sm text-[#526056] outline-none transition focus:border-[#647e6e] focus:ring-4 focus:ring-[#647e6e]/10"
            />
          </div>
          <div>
            <label htmlFor="entry-image" className="mb-2 block text-sm font-medium text-[#44554b]">Image URL</label>
            <input
              id="entry-image"
              name="imageUrl"
              type="url"
              placeholder="https://…"
              required
              className="w-full rounded-xl border border-[#dfdfd5] bg-white px-4 py-3 text-sm text-[#263830] outline-none transition placeholder:text-[#afb5ad] focus:border-[#647e6e] focus:ring-4 focus:ring-[#647e6e]/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="entry-content" className="mb-2 block text-sm font-medium text-[#44554b]">Your entry</label>
          <textarea
            id="entry-content"
            name="content"
            rows="5"
            maxLength="3000"
            placeholder="What would you like to remember about today?"
            required
            className="w-full resize-y rounded-xl border border-[#dfdfd5] bg-white px-4 py-3 text-sm leading-6 text-[#263830] outline-none transition placeholder:text-[#afb5ad] focus:border-[#647e6e] focus:ring-4 focus:ring-[#647e6e]/10"
          />
        </div>

        {message && (
          <p role="alert" className="rounded-xl border border-[#edd9b8] bg-[#fff7e9] px-4 py-3 text-sm leading-5 text-[#805d2b]">
            {message}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-[#e9e7df] pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl px-5 py-3 text-sm font-semibold text-[#66746a] transition hover:bg-[#f0efe9]">Cancel</button>
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#344d42] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263b31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344d42]">
            <IconPlus /> Save entry
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

function EntryDetailModal({ entry, onClose }) {
  return (
    <ModalFrame onClose={onClose} labelledBy="detail-entry-title" size="max-w-2xl">
      <div className="relative aspect-[1.8/1] max-h-[360px] bg-[#e7e5dc]">
        <img src={entry.imageUrl} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <div className="absolute top-4 right-4"><CloseButton onClick={onClose} /></div>
        <time dateTime={entry.date} className="absolute bottom-5 left-6 text-xs font-semibold tracking-[0.15em] text-white uppercase sm:left-8">
          {formatDate(entry.date, { weekday: "long" })}
        </time>
      </div>
      <div className="max-h-[55vh] overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
        <p className="text-xs font-medium tracking-wide text-[#849087]">{formatDate(entry.date)}</p>
        <h2 id="detail-entry-title" className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#263830] sm:text-4xl">{entry.title}</h2>
        <p className="mt-6 whitespace-pre-wrap text-[15px] leading-7 text-[#59675e]">{entry.content}</p>
      </div>
    </ModalFrame>
  );
}

function App() {
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [formMessage, setFormMessage] = useState("");

  useEffect(() => {
    try {
      const savedEntries = localStorage.getItem(STORAGE_KEY);
      if (savedEntries) {
        const parsedEntries = JSON.parse(savedEntries);
        if (Array.isArray(parsedEntries)) setEntries(parsedEntries);
      }
    } catch {
      setFormMessage("Your saved entries could not be read. You can still start a fresh page.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      setFormMessage("This browser could not save your entry. Check available storage and try again.");
    }
  }, [entries, isLoading]);

  useEffect(() => {
    if (!isAddModalOpen && !selectedEntry) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsAddModalOpen(false);
        setSelectedEntry(null);
        setFormMessage("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAddModalOpen, selectedEntry]);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries],
  );

  function handleAddEntry(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const date = String(formData.get("date") ?? "");
    const imageUrl = String(formData.get("imageUrl") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();

    if (!title || !date || !imageUrl || !content) {
      setFormMessage("Please fill in every field before saving your entry.");
      return;
    }

    const newEntry = {
      id: crypto.randomUUID(),
      title,
      date,
      imageUrl,
      content,
    };

    if (entries.some((entry) => entry.date === newEntry.date)) {
      setFormMessage("You already have an entry for this day. Come back tomorrow to add another.");
      return;
    }

    setEntries((currentEntries) => [...currentEntries, newEntry]);
    setFormMessage("");
    setIsAddModalOpen(false);
  }

  function openAddModal() {
    setFormMessage("");
    setIsAddModalOpen(true);
  }

  function closeAddModal() {
    setIsAddModalOpen(false);
    setFormMessage("");
  }

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#f6f5f0] text-[#263830]">
      <div className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between border-b border-[#e6e5dc] py-5 sm:py-6">
          <a href="#home" className="flex items-center gap-3 no-underline" aria-label="Daybook home">
            <LogoMark />
            <span>
              <span className="block text-[15px] font-bold tracking-[-0.035em] text-[#2c3e34]">daybook</span>
              <span className="mt-0.5 block text-[9px] font-semibold tracking-[0.2em] text-[#92998f] uppercase">Personal diary</span>
            </span>
          </a>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#344d42] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263b31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344d42] sm:px-5 sm:py-3"
          >
            <IconPlus /> <span className="hidden sm:inline">Add entry</span><span className="sm:hidden">Add</span>
          </button>
        </header>

        <section id="home" className="relative mt-8 overflow-hidden rounded-[28px] bg-[#344d42] px-6 py-8 text-[#f7f5ed] shadow-[0_18px_40px_rgba(35,51,45,0.12)] sm:mt-10 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
          <div className="pointer-events-none absolute -top-32 right-[-4rem] size-[25rem] rounded-full border border-white/10 sm:right-6" />
          <div className="pointer-events-none absolute -top-20 right-[-1rem] size-[18rem] rounded-full border border-white/10 sm:right-20" />
          <div className="pointer-events-none absolute top-1/2 right-[11%] size-40 -translate-y-1/2 rounded-full bg-[#81917a]/20 blur-2xl" />
          <div className="relative flex flex-col justify-between gap-10 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#d8dece] uppercase">
                <span className="size-1.5 rounded-full bg-[#d6c99c]" /> Your personal space
              </div>
              <h1 className="mt-5 max-w-xl text-[2.4rem] leading-[1.05] font-semibold tracking-[-0.06em] sm:text-5xl lg:text-[3.5rem]">
                Keep the days<br className="hidden sm:block" /> that make you, you.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-[#d2dacf] sm:text-[15px]">
                A quiet place to hold onto the little moments, big feelings, and everything in between.
              </p>
            </div>

            <div className="flex items-end justify-between gap-8 border-t border-white/15 pt-5 sm:min-w-44 sm:flex-col sm:items-start sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#c2cabc] uppercase">Today</p>
                <p className="mt-1.5 text-sm font-medium text-white">{todayLabel}</p>
              </div>
              <div>
                <p className="text-3xl font-light tracking-[-0.05em] text-white">{entries.length.toString().padStart(2, "0")}</p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] text-[#c2cabc] uppercase">{entries.length === 1 ? "page saved" : "pages saved"}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-11 sm:mt-14" aria-labelledby="entries-heading">
          <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[#e6e5dc] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#92998f] uppercase">The collection</p>
              <h2 id="entries-heading" className="mt-1 text-2xl font-semibold tracking-[-0.045em] text-[#2c3e34] sm:text-[28px]">Your diary</h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#849087]">
              <span className="grid size-7 place-items-center rounded-full bg-[#e9ebe3] text-[#627567]">
                <svg viewBox="0 0 20 20" fill="none" className="size-3.5" aria-hidden="true">
                  <path d="M5 6h10M7 10h8m-6 4h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </span>
              Newest first <span className="text-[#c0c5bc]">·</span> {entries.length} {entries.length === 1 ? "entry" : "entries"}
            </div>
          </div>

          {formMessage && !isAddModalOpen && (
            <p role="status" className="mb-5 rounded-xl border border-[#edd9b8] bg-[#fff7e9] px-4 py-3 text-sm text-[#805d2b]">{formMessage}</p>
          )}

          {isLoading ? (
            <div className="rounded-2xl border border-[#e7e5dc] bg-white px-6 py-14 text-center text-sm text-[#849087]">Opening your diary…</div>
          ) : sortedEntries.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sortedEntries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} onOpen={() => setSelectedEntry(entry)} />
              ))}
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-dashed border-[#d9dcd1] bg-[#f9f8f4] px-6 py-12 text-center sm:px-10 sm:py-16">
              <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#e9ebe3] text-[#58705f]">
                <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                  <path d="M7 4.5h7.5L19 9v10.5H7a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M14 4.5V9h5M9 13h6m-6 3h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="mt-5 text-[10px] font-bold tracking-[0.2em] text-[#939c91] uppercase">A blank page, full of possibility</p>
              <h3 className="mt-2 text-xl font-semibold tracking-[-0.035em] text-[#34483c]">Your story starts here.</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#849087]">Save one moment from today. A sentence, a photo, a feeling you want to keep.</p>
              <button type="button" onClick={openAddModal} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#ccd3c8] bg-white px-4 py-2.5 text-sm font-semibold text-[#405849] shadow-sm transition hover:border-[#93a494] hover:bg-[#f6f7f2]">
                <IconPlus /> Write your first entry
              </button>
            </div>
          )}
        </section>

        <footer className="mt-14 flex flex-col gap-2 border-t border-[#e6e5dc] pt-5 text-[11px] text-[#92998f] sm:flex-row sm:items-center sm:justify-between">
          <span>Made for the moments that matter.</span>
          <span>Your entries are saved in this browser.</span>
        </footer>
      </div>

      {isAddModalOpen && (
        <AddEntryModal onClose={closeAddModal} onSubmit={handleAddEntry} message={formMessage} />
      )}
      {selectedEntry && (
        <EntryDetailModal entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
      )}
    </main>
  );
}

export default App;
