import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'motion/react';
import { Layers, Plus, RotateCw, Trash2, Sparkles } from 'lucide-react';
import Layout from '../../components/Layout';
import { SpotlightCard } from '../../components/Brand';
import { get, post, del } from '../../api/client';
import { pushToast } from '../../store/slices';

export default function FlashcardsPage() {
  const dispatch = useDispatch();
  const [decks, setDecks] = useState([]);
  const [due, setDue] = useState([]);
  const [stats, setStats] = useState({ totalCards: 0, dueCards: 0, masteredCards: 0 });
  const [deckTitle, setDeckTitle] = useState('');
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [cards, setCards] = useState([]);
  const [newCard, setNewCard] = useState({ front: '', back: '' });
  const [flipped, setFlipped] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);

  async function loadAll() {
    const [d, du, st] = await Promise.all([
      get('/api/flashcards/decks'),
      get('/api/flashcards/due'),
      get('/api/flashcards/statistics'),
    ]);
    setDecks(d.decks || []);
    setDue(du.cards || []);
    setStats(st.stats || {});
    if (!activeDeckId && d.decks?.[0]) setActiveDeckId(d.decks[0]._id);
  }

  useEffect(() => { loadAll().catch(() => {}); }, []);
  useEffect(() => {
    if (!activeDeckId) return;
    get(`/api/flashcards/decks/${activeDeckId}/cards`).then((r) => setCards(r.cards || [])).catch(() => {});
  }, [activeDeckId]);

  async function createDeck(e) {
    e.preventDefault();
    if (!deckTitle.trim()) return;
    const res = await post('/api/flashcards/decks', { title: deckTitle.trim() });
    setDeckTitle('');
    setActiveDeckId(res.deck._id);
    loadAll();
  }

  async function addCard(e) {
    e.preventDefault();
    if (!activeDeckId || !newCard.front.trim() || !newCard.back.trim()) return;
    await post(`/api/flashcards/decks/${activeDeckId}/cards`, newCard);
    setNewCard({ front: '', back: '' });
    loadAll();
    get(`/api/flashcards/decks/${activeDeckId}/cards`).then((r) => setCards(r.cards || []));
  }

  async function reviewCard(rating) {
    const card = due[reviewIdx];
    if (!card) return;
    await post(`/api/flashcards/cards/${card._id}/review`, { rating });
    setFlipped(false);
    if (reviewIdx + 1 < due.length) setReviewIdx(reviewIdx + 1);
    else { setReviewIdx(0); loadAll(); dispatch(pushToast({ type: 'success', message: 'Revision queue completed! +5 XP/card' })); }
  }

  const currentDue = due[reviewIdx];

  return (
    <Layout hideFooter fullWidth workspace="student">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 space-y-4">
          <SpotlightCard className="p-4 space-y-3">
            <h2 className="font-display font-bold text-base flex items-center gap-2"><Layers className="w-4 h-4 text-accent" /> Flashcard Decks</h2>
            <form onSubmit={createDeck} className="flex gap-2">
              <input value={deckTitle} onChange={(e) => setDeckTitle(e.target.value)} placeholder="New deck title..." className="flex-1 px-3 py-2 rounded-xl border border-line bg-bg text-xs" />
              <button type="submit" className="p-2 rounded-xl bg-accent text-white"><Plus className="w-4 h-4" /></button>
            </form>
            <div className="space-y-1.5">
              {decks.map((d) => (
                <div key={d._id} className={`flex items-center justify-between p-2.5 rounded-xl text-xs cursor-pointer ${activeDeckId === d._id ? 'bg-accent text-white font-semibold' : 'hover:bg-sunken'}`}>
                  <span onClick={() => setActiveDeckId(d._id)} className="truncate flex-1">{d.title} ({d.cardCount})</span>
                  <button onClick={async () => { await del(`/api/flashcards/decks/${d._id}`); loadAll(); }} className="ml-2 opacity-75"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </aside>

        <section className="lg:col-span-9 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <SpotlightCard className="p-4"><p className="text-xs text-muted">Total Cards</p><p className="font-display font-bold text-2xl">{stats.totalCards}</p></SpotlightCard>
            <SpotlightCard className="p-4"><p className="text-xs text-muted">Due Today</p><p className="font-display font-bold text-2xl text-accent">{stats.dueCards}</p></SpotlightCard>
            <SpotlightCard className="p-4"><p className="text-xs text-muted">Mastered</p><p className="font-display font-bold text-2xl text-emerald">{stats.masteredCards}</p></SpotlightCard>
          </div>

          <SpotlightCard className="p-6 space-y-4">
            <h2 className="font-display font-bold text-lg flex items-center gap-2"><Sparkles className="w-4 h-4 text-teal" /> SM-2 Spaced Repetition Queue</h2>
            {currentDue ? (
              <div className="space-y-4">
                <motion.div
                  onClick={() => setFlipped((f) => !f)}
                  whileTap={{ scale: 0.99 }}
                  className="p-8 rounded-2xl border border-line bg-sunken/50 min-h-[180px] flex flex-col items-center justify-center text-center cursor-pointer select-none"
                >
                  <span className="text-[11px] font-bold uppercase text-muted mb-2">{flipped ? 'Answer' : 'Question (Click to flip)'}</span>
                  <p className="font-display font-bold text-xl">{flipped ? currentDue.back : currentDue.front}</p>
                  <RotateCw className="w-4 h-4 text-muted mt-4" />
                </motion.div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'again', label: 'Again', cls: 'border-red-500/40 text-red-500' },
                    { id: 'hard', label: 'Hard', cls: 'border-signal/40 text-signal' },
                    { id: 'good', label: 'Good', cls: 'border-accent/40 text-accent' },
                    { id: 'easy', label: 'Easy', cls: 'border-emerald/40 text-emerald' },
                  ].map((b) => (
                    <button key={b.id} onClick={() => reviewCard(b.id)} className={`py-2.5 rounded-xl border text-xs font-bold hover:bg-sunken ${b.cls}`}>
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">No flashcards due right now. Add cards to a deck below to start practicing!</p>
            )}
          </SpotlightCard>

          {activeDeckId && (
            <SpotlightCard className="p-6 space-y-4">
              <h3 className="font-display font-bold text-base">Add Card to Active Deck ({cards.length} cards)</h3>
              <form onSubmit={addCard} className="grid sm:grid-cols-2 gap-3">
                <input value={newCard.front} onChange={(e) => setNewCard({ ...newCard, front: e.target.value })} placeholder="Front (Question / Concept)" className="px-3.5 py-2.5 rounded-xl border border-line bg-bg text-xs" />
                <input value={newCard.back} onChange={(e) => setNewCard({ ...newCard, back: e.target.value })} placeholder="Back (Answer / Explanation)" className="px-3.5 py-2.5 rounded-xl border border-line bg-bg text-xs" />
                <button type="submit" className="sm:col-span-2 py-2.5 rounded-xl bg-teal text-white text-xs font-semibold">Add Flashcard</button>
              </form>
            </SpotlightCard>
          )}
        </section>
      </div>
    </Layout>
  );
}
