/**
 * PawCare backend — konfigurasi skema database (Google Sheets).
 * Setiap key = nama sheet, value = daftar kolom. Kolom di JSON_COLS disimpan sebagai JSON.
 */
var SCHEMA = {
  Users: ['id', 'email', 'phone', 'name', 'role', 'passHash', 'salt', 'pinHash', 'status', 'city', 'address', 'referralCode', 'referredBy', 'membershipUntil', 'points', 'resetCode', 'resetExpires', 'home', 'shards', 'createdAt'],
  Sessions: ['token', 'userId', 'createdAt', 'expiresAt'],
  Partners: ['id', 'userId', 'type', 'types', 'onboardingStatus', 'legalData', 'verification', 'submittedAt', 'verifiedAt', 'name', 'city', 'address', 'lat', 'lng', 'phone', 'bio', 'licenseNo', 'licenseFileId', 'specialties', 'species', 'open24h', 'homeVisit', 'rating', 'ratingCount', 'verified', 'online', 'chatPrice', 'commissionRate', 'bankName', 'bankAccount', 'bankHolder', 'photo', 'createdAt'],
  Services: ['id', 'partnerId', 'category', 'name', 'description', 'price', 'durationMin', 'sizePricing', 'active', 'createdAt'],
  Schedules: ['id', 'partnerId', 'serviceId', 'date', 'start', 'end', 'quota', 'booked', 'location', 'createdAt'],
  Pets: ['id', 'ownerId', 'name', 'species', 'breed', 'sex', 'birthDate', 'weightKg', 'color', 'sterilized', 'microchip', 'allergies', 'chronic', 'bloodType', 'behaviorNotes', 'photo', 'shareCode', 'deceased', 'home', 'createdAt'],
  PetAccess: ['id', 'petId', 'partnerId', 'partnerName', 'grantedBy', 'until', 'revoked', 'createdAt'],
  MedicalRecords: ['id', 'petId', 'partnerId', 'partnerName', 'authorUserId', 'visitDate', 'type', 'subjective', 'objective', 'temp', 'pulse', 'resp', 'weightKg', 'bcs', 'assessment', 'diagnosisCode', 'diagnosisName', 'plan', 'nextControl', 'refType', 'refId', 'locked', 'addendum', 'createdAt'],
  Vaccinations: ['id', 'petId', 'kind', 'name', 'batch', 'date', 'nextDue', 'partnerId', 'partnerName', 'notes', 'createdAt'],
  Weights: ['id', 'petId', 'date', 'weightKg', 'createdAt'],
  Prescriptions: ['id', 'petId', 'recordId', 'partnerId', 'partnerName', 'items', 'notes', 'validUntil', 'status', 'createdAt'],
  Bookings: ['id', 'code', 'ownerId', 'petId', 'partnerId', 'serviceId', 'scheduleId', 'category', 'date', 'start', 'address', 'notes', 'status', 'amount', 'discount', 'commission', 'paymentId', 'payMethod', 'walkIn', 'partnerNotes', 'beforePhoto', 'afterPhoto', 'consent', 'createdAt'],
  Consultations: ['id', 'ownerId', 'petId', 'partnerId', 'requestedPartnerId', 'mode', 'scheduledAt', 'stage', 'offeredAt', 'broadcastAt', 'declinedBy', 'status', 'complaint', 'category', 'amount', 'discount', 'commission', 'paymentId', 'acceptedAt', 'endedAt', 'summary', 'outcome', 'referralPartnerId', 'videoRoom', 'followupUntil', 'parentId', 'consent', 'createdAt'],
  Messages: ['id', 'consultationId', 'senderId', 'text', 'fileId', 'createdAt'],
  Products: ['id', 'partnerId', 'name', 'category', 'species', 'price', 'stock', 'description', 'photo', 'requiresRx', 'listed', 'active', 'createdAt'],
  Orders: ['id', 'ownerId', 'partnerId', 'items', 'subtotal', 'shipping', 'discount', 'total', 'commission', 'address', 'courier', 'trackingNo', 'status', 'prescriptionId', 'paymentId', 'repeatWeeks', 'nextRepeat', 'createdAt'],
  LabOrders: ['id', 'petId', 'ownerId', 'partnerId', 'tests', 'status', 'amount', 'commission', 'paymentId', 'results', 'resultFileId', 'verifiedBy', 'releasedAt', 'createdAt'],
  Payments: ['id', 'userId', 'refType', 'refId', 'amount', 'description', 'status', 'mayarId', 'mayarTxId', 'link', 'paidAt', 'raw', 'createdAt'],
  Ledger: ['id', 'partnerId', 'refType', 'refId', 'gross', 'commission', 'net', 'status', 'releasedAt', 'payoutId', 'createdAt'],
  Payouts: ['id', 'partnerId', 'amount', 'status', 'note', 'processedAt', 'createdAt'],
  Reviews: ['id', 'userId', 'partnerId', 'refType', 'refId', 'rating', 'comment', 'hidden', 'createdAt'],
  Notifications: ['id', 'userId', 'category', 'title', 'body', 'link', 'read', 'createdAt'],
  Reminders: ['id', 'petId', 'ownerId', 'kind', 'title', 'dueDate', 'sent', 'done', 'createdAt'],
  Events: ['id', 'partnerId', 'title', 'description', 'date', 'time', 'city', 'location', 'price', 'quota', 'booked', 'photo', 'active', 'createdAt'],
  EventTickets: ['id', 'eventId', 'userId', 'status', 'paymentId', 'code', 'createdAt'],
  Articles: ['id', 'title', 'species', 'category', 'body', 'cover', 'authorId', 'published', 'createdAt'],
  Banners: ['id', 'title', 'subtitle', 'image', 'link', 'active', 'createdAt'],
  MembershipPlans: ['id', 'name', 'price', 'months', 'benefits', 'chatDiscountPct', 'serviceDiscountPct', 'active', 'createdAt'],
  InsuranceLeads: ['id', 'userId', 'petId', 'plan', 'phone', 'status', 'notes', 'createdAt'],
  LostFound: ['id', 'userId', 'petId', 'type', 'title', 'description', 'city', 'lastSeen', 'photo', 'contact', 'status', 'createdAt'],
  Adoptions: ['id', 'posterId', 'name', 'species', 'breed', 'ageText', 'city', 'description', 'photo', 'status', 'createdAt'],
  Vouchers: ['id', 'code', 'type', 'value', 'maxDiscount', 'minSpend', 'validUntil', 'quota', 'used', 'appliesTo', 'active', 'createdAt'],
  Disputes: ['id', 'userId', 'refType', 'refId', 'reason', 'status', 'resolution', 'createdAt'],
  Files: ['id', 'ownerId', 'driveId', 'name', 'mime', 'refType', 'refId', 'private', 'createdAt'],
  Settings: ['key', 'value', 'description'],
  AccessRequests: ['id', 'petId', 'partnerId', 'partnerName', 'reason', 'status', 'createdAt'],
  AuditLog: ['id', 'userId', 'action', 'entity', 'entityId', 'detail', 'createdAt']
};

var JSON_COLS = {
  Users: ['shards'], Partners: ['specialties', 'species', 'types', 'legalData', 'verification'], Consultations: ['declinedBy'], Services: ['sizePricing'],
  Prescriptions: ['items'], Orders: ['items'], LabOrders: ['tests', 'results'],
  MembershipPlans: ['benefits'], Payments: ['raw'], Vouchers: ['appliesTo']
};

/** Kunci sheet yang memakai kolom selain 'id' sebagai primary key. */
var PRIMARY_KEY = { Sessions: 'token', Settings: 'key' };

/** Pengaturan bawaan. Bisa diubah dari panel admin (sheet Settings). */
var DEFAULT_SETTINGS = {
  appName: ['PawCare', 'Nama aplikasi'],
  frontendUrl: ['https://USERNAME.github.io/pawcare/', 'URL GitHub Pages frontend (untuk redirect pembayaran)'],
  commission_chat: ['0.25', 'Komisi chat/video dokter (0-1)'],
  commission_clinic: ['0.08', 'Komisi booking klinik'],
  commission_homevisit: ['0.12', 'Komisi home visit'],
  commission_grooming: ['0.15', 'Komisi grooming'],
  commission_hotel: ['0.15', 'Komisi pet hotel / sitter'],
  commission_vaccine: ['0.08', 'Komisi vaksinasi'],
  commission_lab: ['0.12', 'Komisi lab'],
  commission_shop: ['0.10', 'Komisi toko & apotek'],
  commission_event: ['0.10', 'Komisi tiket event'],
  booking_fee: ['5000', 'Biaya layanan booking yang dibayar pemilik (Rp)'],
  shipping_flat: ['15000', 'Ongkir flat toko (Rp) bila kurir belum terintegrasi'],
  consult_accept_minutes: ['10', 'Batas menit dokter menerima chat sebelum boleh refund'],
  consult_duration_minutes: ['30', 'Durasi sesi chat (menit)'],
  followup_days: ['3', 'Konsultasi lanjutan gratis (hari)'],
  referral_bonus_points: ['10000', 'Poin referral untuk pengundang & teman (1 poin = Rp1)'],
  points_rate: ['0.01', 'Poin cashback per transaksi (fraksi)'],
  min_payout: ['50000', 'Minimal pencairan mitra (Rp)'],
  zoonotic_codes: ['RABIES,LEPTO,TOXO,SCABIES,RINGWORM,AI', 'Kode diagnosis yang dilaporkan ke Dinas'],
  support_whatsapp: ['6281234567890', 'Nomor WhatsApp CS'],
  emergency_tips: ['Tetap tenang. Jauhkan hewan dari sumber bahaya. Jangan beri obat manusia. Bawa ke klinik 24 jam terdekat dan hubungi klinik saat di perjalanan. Gigitan hewan pada manusia: cuci luka dengan sabun di air mengalir 15 menit, lalu segera ke Puskesmas/Rabies Center.', 'Panduan darurat'],
  region_name: ['Bali', 'Nama wilayah layanan'],
  dispatch_seconds: ['30', 'Detik menunggu dokter pilihan sebelum konsultasi ditawarkan ke semua dokter tersedia'],
  consult_any_price: ['50000', 'Tarif konsultasi "dokter mana saja yang tersedia" (Rp)'],
  id_qr_minutes: ['10', 'Masa berlaku QR layanan kartu ID hewan (menit)'],
  rabies_endemic: ['true', 'Wilayah endemis rabies: pengingat rabies tahunan diutamakan']
};

/** Kategori layanan → kunci komisi. */
var CATEGORY_COMMISSION = {
  consult_chat: 'commission_chat', clinic: 'commission_clinic', homevisit: 'commission_homevisit',
  grooming: 'commission_grooming', hotel: 'commission_hotel', sitter: 'commission_hotel',
  vaccine: 'commission_vaccine', lab: 'commission_lab', shop: 'commission_shop', event: 'commission_event'
};

/** Naikkan bila skema/data perlu dimigrasi; setup() & mode demo memakainya. */
var SCHEMA_VERSION = '1.4';

var PARTNER_TYPES = ['vet', 'clinic', 'groomer', 'hotel', 'shop', 'pharmacy', 'lab'];
var ROLES = ['owner', 'partner', 'admin'];
