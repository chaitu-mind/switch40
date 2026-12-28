import type { DesignExercise } from "../types";

export const LLD_SECTIONS = [
  "Requirements",
  "Classes and interfaces",
  "Relationships",
  "Design patterns",
  "Code structure",
  "Trade-offs",
  "Extensions",
] as const;

interface Parts {
  requirements: string;
  classes: string;
  relationships: string;
  patterns: string;
  code: string;
  tradeoffs: string;
  extensions: string;
}

const L = (id: string, title: string, problem: string, experienceLink: string, p: Parts, followUps: string): DesignExercise => {
  const points = (s: string) => s.split(" | ");
  return {
    id: `lld-${id}`,
    kind: "lld",
    title,
    problem,
    experienceLink,
    sections: [
      { title: LLD_SECTIONS[0], points: points(p.requirements) },
      { title: LLD_SECTIONS[1], points: points(p.classes) },
      { title: LLD_SECTIONS[2], points: points(p.relationships) },
      { title: LLD_SECTIONS[3], points: points(p.patterns) },
      { title: LLD_SECTIONS[4], points: [], code: p.code.trim() },
      { title: LLD_SECTIONS[5], points: points(p.tradeoffs) },
      { title: LLD_SECTIONS[6], points: points(p.extensions) },
    ],
    followUps: points(followUps),
  };
};

export const lldExercises: DesignExercise[] = [
  L("parking-lot", "Parking Lot", "Model a multi-floor lot that allocates spots by vehicle size, issues tickets and charges on exit.",
    "Show how you isolate changing rules (pricing, allocation) behind interfaces.",
    { requirements: "Several floors and spot sizes | Park and unpark | Fee by duration and type | No spot assigned twice",
      classes: "ParkingLot | Floor | Spot(size, occupant) | Vehicle(plate, size) | Ticket | interface AllocationStrategy | interface PricingStrategy",
      relationships: "ParkingLot composes Floors; Floor composes Spots | Ticket references Vehicle and Spot | ParkingLot uses the two strategies",
      patterns: "Strategy for pricing and allocation | Factory for vehicle types | Repository for active tickets",
      code: `
type Size = "bike" | "car" | "truck";
interface Vehicle { plate: string; size: Size }
interface Spot { id: string; size: Size; vehicle?: Vehicle }
interface Ticket { id: string; spot: Spot; vehicle: Vehicle; entry: Date }
interface AllocationStrategy { pick(spots: Spot[], v: Vehicle): Spot | undefined }
interface PricingStrategy { fee(t: Ticket, exit: Date): number }

class ParkingLot {
  private active = new Map<string, Ticket>();
  constructor(private spots: Spot[], private allocation: AllocationStrategy, private pricing: PricingStrategy) {}

  park(vehicle: Vehicle, now = new Date()): Ticket {
    if ([...this.active.values()].some((t) => t.vehicle.plate === vehicle.plate)) throw new Error("Already parked");
    const spot = this.allocation.pick(this.spots, vehicle);
    if (!spot) throw new Error("Lot full");
    spot.vehicle = vehicle;
    const ticket = { id: crypto.randomUUID(), spot, vehicle, entry: now };
    this.active.set(ticket.id, ticket);
    return ticket;
  }

  leave(ticketId: string, now = new Date()): number {
    const ticket = this.active.get(ticketId);
    if (!ticket) throw new Error("Unknown ticket");
    ticket.spot.vehicle = undefined;
    this.active.delete(ticketId);
    return this.pricing.fee(ticket, now);
  }
}`,
      tradeoffs: "Linear spot search is fine for one lot; keep free lists per size for scale | In-memory state needs transactional storage with multiple gates",
      extensions: "EV charging spots | Reservations | Multiple entry gates with concurrency control | Monthly passes" },
    "Two gates assign the last spot simultaneously: what happens? | Add weekend pricing without editing ParkingLot"),

  L("elevator", "Elevator", "Model a building with several elevators serving hall and car requests.",
    "A good chance to show state machines and scheduling trade-offs.",
    { requirements: "Hall calls with direction | Car calls for a floor | Several cars | Sensible, starvation-free scheduling",
      classes: "ElevatorController | Elevator(floor, direction, stops) | Request | interface Scheduler | Door",
      relationships: "Controller owns Elevators and uses a Scheduler | Each Elevator has one Door and a set of stops",
      patterns: "Strategy for scheduling | State for idle, moving, doors open | Observer for floor displays",
      code: `
type Direction = "up" | "down" | "idle";

class Elevator {
  floor = 0;
  direction: Direction = "idle";
  private stops = new Set<number>();
  addStop(floor: number) { this.stops.add(floor); }

  /** Advances one floor using SCAN: keep going while stops remain ahead. */
  step() {
    if (!this.stops.size) { this.direction = "idle"; return; }
    if (this.stops.delete(this.floor)) return; // doors open
    const above = [...this.stops].some((s) => s > this.floor);
    const below = [...this.stops].some((s) => s < this.floor);
    if (this.direction !== "down" && above) this.direction = "up";
    else if (below) this.direction = "down";
    else this.direction = "up";
    this.floor += this.direction === "up" ? 1 : -1;
  }
}

interface Scheduler { choose(cars: Elevator[], floor: number, direction: Direction): Elevator }

class Controller {
  constructor(private cars: Elevator[], private scheduler: Scheduler) {}
  hallCall(floor: number, direction: Direction) { this.scheduler.choose(this.cars, floor, direction).addStop(floor); }
  tick() { this.cars.forEach((c) => c.step()); }
}`,
      tradeoffs: "Nearest-car is simple but can starve distant floors | SCAN is fair but not optimal | Tick simulation eases testing",
      extensions: "Capacity and weight limits | Maintenance mode | Destination dispatch | Fire mode" },
    "How do you test scheduling deterministically? | How do you handle an emergency stop?"),

  L("bookmyshow", "BookMyShow", "Model show listings and seat booking without double booking.",
    "Connect to reservation, expiry and concurrency work you know.",
    { requirements: "Browse shows | See seat map | Hold seats briefly | Pay and confirm | Release on timeout",
      classes: "Movie | Theatre | Screen | Show | Seat | ShowSeat(state, holdUntil) | Booking | interface PaymentGateway",
      relationships: "Screen composes Seats | Show references Movie and Screen and owns ShowSeats | Booking references ShowSeats",
      patterns: "State for seat lifecycle | Strategy for pricing | Adapter for payment providers",
      code: `
type SeatState = "available" | "held" | "booked";
interface ShowSeat { id: string; state: SeatState; holdUntil?: number; holder?: string }

class SeatInventory {
  constructor(private seats: Map<string, ShowSeat>, private now: () => number = Date.now) {}

  private free(s: ShowSeat) {
    return s.state === "available" || (s.state === "held" && s.holdUntil! <= this.now());
  }

  /** All-or-nothing: check every seat before mutating any. */
  hold(userId: string, ids: string[], ttlMs = 300_000) {
    const chosen = ids.map((id) => this.seats.get(id));
    if (chosen.some((s) => !s || !this.free(s))) throw new Error("Seat unavailable");
    chosen.forEach((s) => Object.assign(s!, { state: "held", holder: userId, holdUntil: this.now() + ttlMs }));
  }

  confirm(userId: string, ids: string[]) {
    const chosen = ids.map((id) => this.seats.get(id)!);
    if (chosen.some((s) => s.holder !== userId || s.state !== "held" || s.holdUntil! <= this.now()))
      throw new Error("Hold expired");
    chosen.forEach((s) => Object.assign(s, { state: "booked", holdUntil: undefined }));
  }
}`,
      tradeoffs: "In one process this is atomic; with a database use row locks or a conditional update | Redis holds are fast but need the database as final guard",
      extensions: "Offers and coupons | Cancellation and refunds | Waiting list" },
    "Payment succeeds after the hold expired: what now? | How would you write the SQL to hold seats safely?"),

  L("splitwise", "Splitwise", "Track shared expenses, balances and settlement between friends.",
    "Good for showing precise money handling and extensibility.",
    { requirements: "Groups and users | Equal, exact and percentage splits | Balances | Settle up | No rounding drift",
      classes: "User | Group | Expense | interface SplitStrategy | BalanceSheet",
      relationships: "Group has Users and Expenses | Expense uses a SplitStrategy | BalanceSheet is derived from expenses",
      patterns: "Strategy for split types | Factory to select a strategy | Event log as source of truth",
      code: `
type Shares = Map<string, number>; // userId -> paise
interface SplitStrategy { split(totalPaise: number, users: string[]): Shares }

class EqualSplit implements SplitStrategy {
  split(total: number, users: string[]): Shares {
    const base = Math.floor(total / users.length);
    const extra = total - base * users.length;
    return new Map(users.map((u, i) => [u, base + (i < extra ? 1 : 0)]));
  }
}

class BalanceSheet {
  private net = new Map<string, number>(); // positive = is owed
  add(paidBy: string, total: number, users: string[], strategy: SplitStrategy) {
    const shares = strategy.split(total, users);
    this.net.set(paidBy, (this.net.get(paidBy) ?? 0) + total);
    for (const [u, amt] of shares) this.net.set(u, (this.net.get(u) ?? 0) - amt);
  }

  /** Greedy settlement: match largest debtor with largest creditor. */
  settlements(): [from: string, to: string, amount: number][] {
    const creditors = [...this.net].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const debtors = [...this.net].filter(([, v]) => v < 0).map(([u, v]) => [u, -v] as [string, number]).sort((a, b) => b[1] - a[1]);
    const out: [string, string, number][] = [];
    for (let i = 0, j = 0; i < debtors.length && j < creditors.length; ) {
      const amt = Math.min(debtors[i][1], creditors[j][1]);
      out.push([debtors[i][0], creditors[j][0], amt]);
      if ((debtors[i][1] -= amt) === 0) i++;
      if ((creditors[j][1] -= amt) === 0) j++;
    }
    return out;
  }
}`,
      tradeoffs: "Integer minor units avoid float errors | Minimum-transaction settlement is NP-hard; greedy is good enough",
      extensions: "Multi-currency | Recurring expenses | Audit history and edits" },
    "How do you edit an old expense safely? | How do you distribute rounding fairly?"),

  L("logging-framework", "Logging Framework", "Design a logger with levels, multiple destinations and formatting.",
    "Relate to logging standards you set for a team.",
    { requirements: "Levels with filtering | Multiple sinks | Pluggable format | Failure in one sink must not break the app | Context propagation",
      classes: "Logger | interface Sink | interface Formatter | LogRecord",
      relationships: "Logger holds many Sinks | Each Sink uses a Formatter | child() Logger inherits context",
      patterns: "Strategy for formatting | Observer-like fan-out to sinks | Decorator for buffering or redaction",
      code: `
enum Level { Debug = 10, Info = 20, Warn = 30, Error = 40 }
interface LogRecord { level: Level; message: string; time: string; context: Record<string, unknown> }
interface Formatter { format(r: LogRecord): string }
interface Sink { write(line: string): void }

const json: Formatter = { format: (r) => JSON.stringify({ ...r, level: Level[r.level] }) };

class Logger {
  constructor(
    private sinks: Sink[],
    private min = Level.Info,
    private formatter: Formatter = json,
    private context: Record<string, unknown> = {},
  ) {}

  child(extra: Record<string, unknown>) {
    return new Logger(this.sinks, this.min, this.formatter, { ...this.context, ...extra });
  }

  log(level: Level, message: string) {
    if (level < this.min) return;
    const line = this.formatter.format({ level, message, time: new Date().toISOString(), context: this.context });
    for (const sink of this.sinks) {
      try { sink.write(line); } catch { /* one failing sink must not affect the others */ }
    }
  }
}`,
      tradeoffs: "Synchronous writes are safe but slow; buffering risks loss on crash | Prefer injection over a Singleton",
      extensions: "Async batching | Sampling | PII redaction | Runtime level changes" },
    "How do you attach a request id without passing the logger everywhere? | What happens under backpressure?"),

  L("notification-service", "Notification Service", "Model sending messages over several channels with preferences and retries.",
    "The class-level counterpart of the HLD exercise.",
    { requirements: "Email, SMS, push | User preferences | Templates | Retry transient failures | Add channels without editing the core",
      classes: "NotificationService | interface Channel | TemplateRenderer | PreferenceRepository | RetryingChannel",
      relationships: "Service depends on Channel and repository interfaces | RetryingChannel wraps a Channel",
      patterns: "Strategy for channels | Decorator for retry | Factory/registry | Dependency Injection",
      code: `
type Kind = "email" | "sms" | "push";
interface Message { userId: string; body: string }
interface Channel { kind: Kind; send(m: Message): Promise<void> }
interface Preferences { allowed(userId: string, kind: Kind): Promise<boolean> }

class RetryingChannel implements Channel {
  constructor(private inner: Channel, private attempts = 3, private wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))) {}
  get kind() { return this.inner.kind; }
  async send(m: Message) {
    for (let i = 1; ; i++) {
      try { return await this.inner.send(m); }
      catch (e) {
        if (i >= this.attempts) throw e;
        await this.wait(2 ** i * 100);
      }
    }
  }
}

class NotificationService {
  private channels: Map<Kind, Channel>;
  constructor(channels: Channel[], private preferences: Preferences) {
    this.channels = new Map(channels.map((c) => [c.kind, c]));
  }
  async notify(m: Message, kinds: Kind[]) {
    const allowed: Channel[] = [];
    for (const k of kinds) {
      const channel = this.channels.get(k);
      if (channel && (await this.preferences.allowed(m.userId, k))) allowed.push(channel);
    }
    return Promise.allSettled(allowed.map((c) => c.send(m)));
  }
}`,
      tradeoffs: "In-process retry is simple but lost on restart; a queue is durable | allSettled isolates channel failures",
      extensions: "Priorities and quiet hours | Provider failover | Delivery receipts" },
    "Distinguish retryable from permanent errors | Add a WhatsApp channel: which files change?"),

  L("shopping-cart", "Shopping Cart", "Model a cart with line items, promotions and checkout totals.",
    "Show clean domain invariants and testability.",
    { requirements: "Add, update, remove | Prices from catalogue | Stackable promotion rules | Accurate totals",
      classes: "Cart | CartItem | Product | interface PromotionRule | Catalogue",
      relationships: "Cart composes CartItems | CartItem references a product id | Cart applies PromotionRules",
      patterns: "Strategy/chain for promotions | Repository for carts",
      code: `
interface Product { id: string; price: number } // minor units
interface Catalogue { get(id: string): Product | undefined }
interface Line { product: Product; quantity: number }
interface PromotionRule { discount(lines: Line[], subtotal: number): number }

class Cart {
  private items = new Map<string, number>();
  constructor(private catalogue: Catalogue, private rules: PromotionRule[] = []) {}

  setQuantity(productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0) throw new Error("Invalid quantity");
    if (!this.catalogue.get(productId)) throw new Error("Unknown product");
    if (quantity === 0) this.items.delete(productId);
    else this.items.set(productId, quantity);
  }

  totals() {
    const lines = [...this.items].map(([id, quantity]) => ({ product: this.catalogue.get(id)!, quantity }));
    const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
    const discount = Math.min(subtotal, this.rules.reduce((s, r) => s + r.discount(lines, subtotal), 0));
    return { subtotal, discount, total: subtotal - discount };
  }
}`,
      tradeoffs: "Recompute prices at checkout rather than trusting stored ones | Promotion stacking order must be defined",
      extensions: "Coupons with expiry | Tax and shipping | Merging guest and user carts" },
    "Where do you validate stock? | How do you make promotions configurable?"),

  L("ride-booking", "Ride Booking", "Model riders requesting trips, matching drivers and pricing.",
    "Combine state machines with strategy-based matching.",
    { requirements: "Request ride | Match nearest available driver | Trip lifecycle | Fare calculation | No driver double-assigned",
      classes: "Rider | Driver(status, location) | Trip(state) | interface MatchingStrategy | interface FareStrategy | TripService",
      relationships: "Trip references Rider and Driver | TripService uses both strategies",
      patterns: "State machine for trips | Strategy for matching and fares | Observer for status updates",
      code: `
type TripState = "requested" | "assigned" | "ongoing" | "completed" | "cancelled";
const NEXT: Record<TripState, TripState[]> = {
  requested: ["assigned", "cancelled"],
  assigned: ["ongoing", "cancelled"],
  ongoing: ["completed"],
  completed: [],
  cancelled: [],
};
interface Point { lat: number; lng: number }
interface Driver { id: string; at: Point; free: boolean }
interface Trip { id: string; from: Point; to: Point; state: TripState; driver?: Driver }
interface MatchingStrategy { match(drivers: Driver[], from: Point): Driver | undefined }

class TripService {
  constructor(private drivers: Driver[], private matching: MatchingStrategy) {}

  private move(trip: Trip, to: TripState) {
    if (!NEXT[trip.state].includes(to)) throw new Error("Invalid transition " + trip.state + " -> " + to);
    trip.state = to;
  }

  assign(trip: Trip) {
    const driver = this.matching.match(this.drivers.filter((d) => d.free), trip.from);
    if (!driver) throw new Error("No drivers");
    this.move(trip, "assigned");
    driver.free = false;
    trip.driver = driver;
  }

  finish(trip: Trip, state: "completed" | "cancelled") {
    this.move(trip, state);
    if (trip.driver) trip.driver.free = true;
  }
}`,
      tradeoffs: "Greedy nearest matching is not globally optimal | Distributed assignment needs a conditional update on driver status",
      extensions: "Surge pricing | Pooling | Driver accept/decline with timeout" },
    "A driver rejects: how does the state machine change? | How do you prevent two trips claiming one driver?"),
];
