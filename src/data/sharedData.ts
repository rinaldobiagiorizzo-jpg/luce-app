/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
export type ActivityType = 'FOOD' | 'NIGHTLIFE' | 'STUDY' | 'WELLNESS' | 'CULTURE' | 'SERVICES';

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  desc: string;
  fullDesc: string;
  icon: string;
  color: string;
  lat: number;
  lng: number;
  action: string;
  participants: string;
  subtitle: string;
  coverImg?: string;
  avatar?: string;
  user?: string;
  participantAvatars?: string[];
  extraCount?: number;
  isPersonal?: boolean;
  isJoined?: boolean;
  isStudyRelated?: boolean;
  phone?: string;
  discount?: string;
  tags?: string[];
}

export const SHARED_ACTIVITIES: Activity[] = [
  {
    id: '1',
    title: 'UNIWAY Caffè',
    type: 'FOOD',
    desc: '20% Off per iscritti',
    fullDesc: 'Il punto di ritrovo preferito per un caffè artigianale e lieviti freschi. Offerta speciale con il Pass.',
    icon: 'coffee',
    color: '#FFCA28',
    lat: 41.8902,
    lng: 12.4922,
    action: 'Scegli il tipo di offerta',
    participants: '124',
    subtitle: 'Via dei Fori Imperiali · Aperto',
    coverImg: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=11',
    user: 'Mark A.',
    participantAvatars: [
      'https://i.pravatar.cc/150?img=11',
      'https://i.pravatar.cc/150?img=60',
      'https://i.pravatar.cc/150?img=33',
    ],
    extraCount: 121,
    phone: '+39 06 1234 5678',
    discount: 'Sconto 20% con UNIWAY Pass',
    tags: ['Caffè', 'Studio', 'Dolci', 'Relax']
  },
  {
    id: '2',
    title: 'Obsidian Room',
    type: 'NIGHTLIFE',
    desc: 'DJ Set stasera',
    fullDesc: 'I migliori DJ della capitale. Ingresso gratuito.',
    icon: 'music',
    color: '#AB47BC',
    lat: 41.9028,
    lng: 12.4964,
    action: 'Scegli il tipo di offerta',
    participants: '86.4K',
    subtitle: 'DJ Set · Stasera 23:00',
    coverImg: 'https://images.unsplash.com/photo-1571266028243-d220c6a9c999?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=60',
    user: 'Leo M.',
    participantAvatars: [
      'https://i.pravatar.cc/150?img=5',
      'https://i.pravatar.cc/150?img=12',
      'https://i.pravatar.cc/150?img=9',
    ],
    extraCount: 812,
    phone: '+39 06 9876 5432',
    discount: 'Ingresso OMAGGIO in lista UNIWAY',
    tags: ['Musica', 'Clubbing', 'DJ Set', 'Festa']
  },
  {
    id: '3',
    title: 'Biblioteca Angelica',
    type: 'CULTURE',
    desc: 'Mostra Manoscritti',
    fullDesc: 'Una delle biblioteche più antiche di Roma, ora ospita una mostra su Dante.',
    icon: 'book-open',
    color: '#42A5F5',
    lat: 41.9000,
    lng: 12.5000,
    action: 'Scegli il tipo di offerta',
    participants: '42',
    subtitle: 'Piazza Sant\'Agostino · 09-19',
    coverImg: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80',
    tags: ['Cibo', 'Gourmet', 'Relax', 'Arte']
  },
  {
    id: '4',
    title: 'Parco del Celio',
    type: 'CULTURE',
    desc: 'Cinema all\'aperto',
    fullDesc: 'Proiezioni gratuite sotto le stelle con vista Colosseo.',
    icon: 'activity',
    color: '#4CAF50',
    lat: 41.8850,
    lng: 12.4950,
    action: 'Vedi Programma',
    participants: '1.2K',
    subtitle: 'Viale del Parco del Celio',
    coverImg: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80',
  },
  {
    id: '32',
    title: 'Infopoint Turistico',
    type: 'SERVICES',
    desc: 'Mappe e Info City',
    fullDesc: 'Punto informazioni ufficiale del comune. Mappe gratuite disponibili.',
    icon: 'briefcase',
    color: '#78909C',
    lat: 41.8910,
    lng: 12.4930,
    action: 'Mappa',
    participants: '55',
    subtitle: 'Via dei Fori Imperiali',
    coverImg: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80',
  },
  {
    id: '34',
    title: 'Copisteria 24h',
    type: 'SERVICES',
    desc: 'Stampe e Spedizioni',
    fullDesc: 'Servizio stampa veloce e punto ritiro pacchi Amazon/DHL.',
    icon: 'briefcase',
    color: '#78909C',
    lat: 41.9050,
    lng: 12.5130,
    action: 'Scegli il tipo di offerta',
    participants: '120',
    subtitle: 'Zona San Lorenzo · 24/7',
    coverImg: 'https://images.unsplash.com/photo-1563241527-2005a5db8ba5?w=800&q=80',
  },
  {
    id: '5',
    title: 'Pasta Express',
    type: 'FOOD',
    desc: 'Menu Studente €8',
    fullDesc: 'Pasta fresca artigianale e bevanda inclusa.',
    icon: 'utensils',
    color: '#FF5252',
    lat: 41.9050,
    lng: 12.4900,
    action: 'Scegli il tipo di offerta',
    participants: '89',
    subtitle: 'Piazza Navona · 12:00-15:00',
    coverImg: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?w=800&q=80',
  },
  { id: '11', title: 'Sushi Zen', type: 'FOOD', desc: 'All You Can Eat €15', fullDesc: 'Il miglior sushi del quartiere.', icon: 'hash', color: '#FF7043', lat: 41.8920, lng: 12.5020, action: 'Scegli il tipo di offerta', participants: '32', subtitle: 'Viale Trastevere', coverImg: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800&q=80' },
  { id: '12', title: 'The Lab Club', type: 'NIGHTLIFE', desc: 'Techno Night', fullDesc: 'Evento underground internazionale.', icon: 'zap', color: '#7E57C2', lat: 41.8970, lng: 12.5120, action: 'Scegli il tipo di offerta', participants: '2.1K', subtitle: 'Zona Ostiense', coverImg: 'https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&q=80' },

  // ── MORE FOOD ──
  { id: '13', title: 'Pizzeria da Baffetto', type: 'FOOD', desc: 'Pizza al taglio €3', fullDesc: 'La pizza più famosa di Roma dal 1969.', icon: 'coffee', color: '#FF5252', lat: 41.8985, lng: 12.4710, action: 'Scegli il tipo di offerta', participants: '1.8K', subtitle: 'Via del Governo Vecchio' },
  { id: '4b', title: 'Bar dello Sport', type: 'FOOD', desc: 'Menu Utente €8', fullDesc: 'Panini e caffè a prezzo fisso.', icon: 'coffee', color: '#FF7043', lat: 41.9050, lng: 12.4930, action: 'Scegli il tipo di offerta', participants: '120', subtitle: 'Piazzale Aldo Moro' },
  { id: '15', title: 'Gelato Naturale', type: 'FOOD', desc: 'Gusti artigianali', fullDesc: 'Gelato con ingredienti 100% naturali.', icon: 'coffee', color: '#FFCA28', lat: 41.8935, lng: 12.4780, action: 'Visita', participants: '245', subtitle: 'Trastevere · Aperto' },
  { id: '16', title: 'Trapizzino', type: 'FOOD', desc: 'Street Food romano', fullDesc: 'Il trapizzino originale dal 2008.', icon: 'coffee', color: '#FF5252', lat: 41.8890, lng: 12.5050, action: 'Scegli il tipo di offerta', participants: '520', subtitle: 'Testaccio · 10-22' },
  { id: '17', title: 'Café Noir', type: 'FOOD', desc: 'Brunch €12', fullDesc: 'Brunch internazionale e specialty coffee.', icon: 'coffee', color: '#FF7043', lat: 41.9100, lng: 12.4820, action: 'Scegli il tipo di offerta', participants: '98', subtitle: 'Prati · Sab-Dom' },

  // ── MORE NIGHTLIFE ──
  { id: '18', title: 'Goa Club', type: 'NIGHTLIFE', desc: 'House Music Friday', fullDesc: 'Il tempio della musica elettronica romana.', icon: 'music', color: '#AB47BC', lat: 41.8870, lng: 12.5200, action: 'Scegli il tipo di offerta', participants: '12.5K', subtitle: 'Via Libetta · 23:30' },
  { id: '19', title: 'Circolo Illuminati', type: 'NIGHTLIFE', desc: 'Indie Night', fullDesc: 'Live music e DJ set indie/alternative.', icon: 'music', color: '#7E57C2', lat: 41.8940, lng: 12.5080, action: 'Scegli il tipo di offerta', participants: '890', subtitle: 'Ostiense · Ven-Sab' },
  { id: '20', title: 'Lanificio 159', type: 'NIGHTLIFE', desc: 'Jazz & Soul', fullDesc: 'Ex lanificio trasformato in spazio culturale.', icon: 'music', color: '#AB47BC', lat: 41.9230, lng: 12.5180, action: 'Scegli il tipo di offerta', participants: '3.2K', subtitle: 'Pietralata · 21:00' },
  { id: '21', title: 'Rashomon Club', type: 'NIGHTLIFE', desc: 'Drum & Bass', fullDesc: 'Underground vibes e sound system potente.', icon: 'zap', color: '#7E57C2', lat: 41.8830, lng: 12.4890, action: 'Scegli il tipo di offerta', participants: '650', subtitle: 'Marconi · 00:00' },

  // ── MORE STUDY ──
  { id: '22', title: 'Coworking Hub', type: 'STUDY', desc: 'Spazio studio gratuito', fullDesc: 'WiFi veloce, prese ovunque, caffè incluso.', icon: 'book-open', color: '#42A5F5', lat: 41.9070, lng: 12.5060, action: 'Check-in', participants: '18', subtitle: 'San Lorenzo · 24/7' },
  { id: '23', title: 'Aula Studio Sapienza', type: 'STUDY', desc: 'Sessione Fisica II', fullDesc: 'Gruppo studio per esame di Fisica II.', icon: 'book-open', color: '#42A5F5', lat: 41.9020, lng: 12.5140, action: 'Partecipa', participants: '5/8 posti', subtitle: 'Città Universitaria' },
  { id: '24', title: 'Biblio Angelica', type: 'STUDY', desc: 'Maratona pre-esame', fullDesc: 'Biblioteca storica con WiFi. Silenzio assoluto.', icon: 'book-open', color: '#42A5F5', lat: 41.8995, lng: 12.4735, action: 'Vai', participants: '42', subtitle: 'Piazza S. Agostino' },
  { id: '25', title: 'Study Café Roma3', type: 'STUDY', desc: 'Ripetizioni Analisi', fullDesc: 'Tutor disponibile per Analisi I e II.', icon: 'book-open', color: '#64B5F6', lat: 41.8680, lng: 12.4790, action: 'Scegli il tipo di offerta', participants: '2/4 posti', subtitle: 'Ostiense · 15:00' },

  // ── MORE WELLNESS ──
  { id: '26', title: 'Yoga al Parco', type: 'WELLNESS', desc: 'Lezione gratuita', fullDesc: 'Yoga all\'aperto ogni mattina alle 7.', icon: 'activity', color: '#4CAF50', lat: 41.9140, lng: 12.4850, action: 'Partecipa', participants: '35', subtitle: 'Villa Borghese · 07:00' },
  { id: '27', title: 'CrossFit Roma', type: 'WELLNESS', desc: 'Prova gratuita', fullDesc: 'Box CrossFit con coach certificati.', icon: 'activity', color: '#66BB6A', lat: 41.8760, lng: 12.4950, action: 'Scegli il tipo di offerta', participants: '180', subtitle: 'Garbatella · 06-22' },
  { id: '28', title: 'Piscina Olimpica', type: 'WELLNESS', desc: 'Nuoto libero €5', fullDesc: 'Piscina 50m riscaldata. Corsia riservata.', icon: 'activity', color: '#4CAF50', lat: 41.9200, lng: 12.4600, action: 'Scegli il tipo di offerta', participants: '310', subtitle: 'Flaminio · 06-21' },

  // ── CULTURE ──
  { id: '29', title: 'MAXXI Museum', type: 'CULTURE', desc: 'Ingresso ridotto €8', fullDesc: 'Museo nazionale delle arti del XXI secolo.', icon: 'film', color: '#FFCA28', lat: 41.9280, lng: 12.4670, action: 'Scegli il tipo di offerta', participants: '2.5K', subtitle: 'Flaminio · Mar-Dom' },
  { id: '30', title: 'Cinema Barberini', type: 'CULTURE', desc: 'Martedì promozione €5', fullDesc: 'Prima visione e rassegne d\'autore.', icon: 'film', color: '#FFA726', lat: 41.9040, lng: 12.4890, action: 'Programma', participants: '780', subtitle: 'Via Barberini' },
  { id: '31', title: 'Teatro India', type: 'CULTURE', desc: 'Spettacolo stasera', fullDesc: 'Teatro contemporaneo sulla riva del Tevere.', icon: 'film', color: '#FFCA28', lat: 41.8700, lng: 12.4720, action: 'Scegli il tipo di offerta', participants: '150', subtitle: 'Marconi · 21:00' },

  // ── SERVICES ──
  { id: '32_b', title: 'Lavanderia Smart', type: 'SERVICES', desc: 'Self-service 24/7', fullDesc: 'Lavatrici e asciugatrici automatiche.', icon: 'briefcase', color: '#78909C', lat: 41.8910, lng: 12.4930, action: 'Mappa', participants: '55', subtitle: 'Trastevere' },
  { id: '33', title: 'Bike Sharing UNIWAY', type: 'SERVICES', desc: '€0.50/corsa iscritti', fullDesc: 'Bici elettriche in tutta Roma.', icon: 'briefcase', color: '#90A4AE', lat: 41.9010, lng: 12.5010, action: 'Scegli il tipo di offerta', participants: '4.2K', subtitle: '150+ stazioni' },
  { id: '34_b', title: 'Copisteria Express', type: 'SERVICES', desc: 'Stampa €0.03/pag', fullDesc: 'Stampa, rilegatura e plotter per tesi.', icon: 'briefcase', color: '#78909C', lat: 41.9050, lng: 12.5130, action: 'Scegli il tipo di offerta', participants: '120', subtitle: 'San Lorenzo · 08-20' },

  // ── UNIVERSITY LIFE & STUDY GROUPS ──
  {
    id: 'uni_1',
    title: 'Gruppo Studio Analisi II',
    type: 'STUDY',
    desc: 'Preparazione esame orale',
    fullDesc: 'Ci troviamo in aula studio 4 per ripassare i teoremi di Analisi II.',
    icon: 'book',
    color: '#00B0FF',
    lat: 41.9030,
    lng: 12.5150,
    action: 'Unisciti',
    participants: '4/6',
    subtitle: 'Sapienza · Aula Studio 4',
    coverImg: 'https://images.unsplash.com/photo-1523240715639-99f840e67498?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=32',
    user: 'Giulia R.',
    participantAvatars: ['https://i.pravatar.cc/150?img=32', 'https://i.pravatar.cc/150?img=31'],
    extraCount: 2,
    isJoined: true,
    isStudyRelated: true,
  },
  {
    id: 'uni_2',
    title: 'Sessione Esami Gennaio',
    type: 'STUDY',
    desc: 'Calendario e info',
    fullDesc: 'Tutte le date degli appelli della sessione invernale per Ingegneria.',
    icon: 'calendar',
    color: '#F44336',
    lat: 41.9010,
    lng: 12.5110,
    action: 'Vedi Date',
    participants: '2.4K',
    subtitle: 'Segreteria Iscritti',
    coverImg: 'https://images.unsplash.com/photo-1506784919141-935017895066?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=1',
    user: 'Admin Uni',
    isPersonal: true,
    isStudyRelated: true,
  },
  {
    id: 'uni_3',
    title: 'Career Day 2026',
    type: 'CULTURE',
    desc: 'Incontro con aziende',
    fullDesc: 'Oltre 50 aziende incontrano gli utenti per posizioni e assunzioni.',
    icon: 'briefcase',
    color: '#673AB7',
    lat: 41.8990,
    lng: 12.5180,
    action: 'Scegli il tipo di offerta',
    participants: '1.2K',
    subtitle: 'Piazzale della Minerva',
    coverImg: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=15',
    user: 'Placement Office',
    participantAvatars: ['https://i.pravatar.cc/150?img=15', 'https://i.pravatar.cc/150?img=16', 'https://i.pravatar.cc/150?img=17'],
    extraCount: 197,
    phone: '+39 06 8765 4321',
    discount: 'Drink omaggio entro le 00:00',
    tags: ['Lavoro', 'Tech', 'Servizi', 'Eventi']
  },
  {
    id: 'uni_4',
    title: 'Study Group: Microeconomia',
    type: 'STUDY',
    desc: 'Esercitazioni pratiche',
    fullDesc: 'Risoluzione vecchi temi d\'esame di Microeconomia. Portate le calcolatrici!',
    icon: 'edit-3',
    color: '#00BCD4',
    lat: 41.8950,
    lng: 12.5100,
    action: 'Partecipa',
    participants: '8/12',
    subtitle: 'Biblioteca Economia',
    coverImg: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=25',
    user: 'Marco V.',
    participantAvatars: ['https://i.pravatar.cc/150?img=25', 'https://i.pravatar.cc/150?img=26'],
    extraCount: 6,
    isJoined: true,
    isStudyRelated: true,
  },
  {
    id: 'uni_5',
    title: 'Assemblea Generale',
    type: 'CULTURE',
    desc: 'Diritti e futuro',
    fullDesc: 'Discussione aperta sulle nuove normative universitarie e borsa di studio.',
    icon: 'users',
    color: '#E91E63',
    lat: 41.9040,
    lng: 12.5160,
    action: 'Partecipa',
    participants: '340',
    subtitle: 'Aula Magna',
    coverImg: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
    avatar: 'https://i.pravatar.cc/150?img=4',
    user: 'Rappresentanti',
  },
];

;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\x5F\x5F\x55\x4E\x49\x57\x41\x59\x5F\x4F\x57\x4E\x45\x52\x5F\x5F',{value:'\x52\x69\x6E\x61\x6C\x64\x6F\x20\x52\x69\x7A\x7A\x6F\x20\x26\x20\x47\x61\x62\x72\x69\x65\x6C\x65\x20\x43\x65\x73\x61\x72\x65\x20\x47\x75\x65\x72\x72\x61'});}}catch(e){}
