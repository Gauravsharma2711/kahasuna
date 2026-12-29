// Hard cases: odd ways of writing facts, and words that only look like facts. All made up.
import { describe, expect, test } from "vitest";
import { compareFacts } from "../src/engine/compare";
import { typedFact } from "../src/engine/facts";
import { mask, unmask, type Tokens } from "../src/engine/mask";
import { findAmounts, findDates, findReferences, findTimes } from "../src/engine/read";
import type { FactType } from "../src/engine/types";

const T = new Date(2026, 11, 29);
const A = (t: string) => findAmounts(t).map((f) => f.value.includes(":") ? f.value.replace(/00$/, "") : String(Number(f.value) / 100)).join("|");
const D = (t: string) => findDates(t, T).map((f) => f.value).join("|");
const H = (t: string) => findTimes(t).map((f) => f.value).join("|");
const R = (t: string) => findReferences(t, T).map((f) => f.value).join("|");
const cases: [string, (t: string) => string, [string, string][]][] = [
  ["amount", A, [
    ["4999₹ refund", "4999"], ["4,999 ₹", "4999"], ["INR4999", "4999"], ["INR4,999.50", "4999.5"], ["Rs4999", "4999"], ["Rs:500", "500"], ["Rs - 500", "500"], ["₹\u200b4,999", "4999"], ["\u200e₹4,999", "4999"], ["₹*4,999*", "4999"], ["**₹4,999**", "4999"],
    ["_₹4,999_", "4999"], ["₹4,999/- only", "4999"], ["₹1.5 L", "150000"], ["2 litre and 1.5L bottle", ""], ["₹2 Cr", "20000000"], ["₹500-700", "500|700"], ["₹500 to ₹700", "500|700"], ["Rs 500 or 700", "500"], ["USD20", "usd:20"], ["US$ 20.50", "usd:2050"], ["20USD", "usd:20"],
    ["five hundred rupees", "500"], ["five thousand rupees", "5000"], ["Rupees four thousand nine hundred ninety nine only", "4999"], ["Rupees Four Thousand Nine Hundred and Ninety-Nine", "4999"], ["paanch hazaar rupaye", "5000"], ["paanch sau rupaye", "500"], ["do lakh diye", "200000"], ["dhai hazaar rupaye", "2500"], ["one lakh rupees", "100000"],
    ["pachas rupaye", "50"], ["पांच हजार रुपये", "5000"], ["₹4,999 (Rupees four thousand nine hundred ninety nine only)", "4999|4999"],
    ["I have a thousand problems", ""], ["one of five hundred people", ""], ["hundred times I called", ""], ["do din mein", ""], ["a lakh times", ""],
    ["₹500 per month for 3 months", "500"], ["I paid 850 on 12 December", "850"], ["paid on 12 December", ""], ["paid in 2026", ""], ["paid for 2 people", ""], ["price 1,299 and 1,499", "1299|1499"], ["₹50 coupon, ₹200 fee", "50|200"],
    ["₹10k-15k", "10000|15000"], ["10k followers", ""], ["5k run", ""], ["my salary is 25000", "25000"], ["25000 salary", "25000"], ["refund 100%", ""], ["charged twice, 499 each", "499"], ["499+99=598", ""], ["₹499+₹99", "499|99"], ["cost me 1.2k", "1200"],
    ["I paid 98765 43210", ""], ["paid via card 4321", ""], ["fine of ₹1000 and 18% GST", "1000"], ["Rs.1000/month", "1000"], ["रु 500", "500"], ["रू. 500", "500"], ["₹ ५००", "500"], ["500 रु", "500"], ["500 रूपये", "500"], ["500 rupay diye", "500"], ["500 rupya", "500"], ["500 bucks", "500"], ["Rs.4,999.00/-", "4999"],
    ["amount: 4999", "4999"], ["amount paid 4999", "4999"], ["Total Rs 4999 paid on 12/12", "4999"], ["$1,200", "usd:1200"], ["$2 million", "usd:2000000"], ["₹3 million", "3000000"], ["-₹500", "500"], ["₹-500", "500"], ["(₹500)", "500"], ["₹500.", "500"], ["₹500,and", "500"], ["₹4,999.99.", "4999.99"], ["₹12,34,567", "1234567"], ["S$20", "sgd:20"], ["₹ 4,999,₹5,000", "4999|5000"],
    ["Rs. 5,000 lakh", "500000000"], ["I got 5000 back", "5000"], ["they owe me 5000", "5000"], ["deposit 20,000 not returned", "20000"], ["Rs. 1 lakh 50 thousand", "150000"], ["1 lakh 25 hazaar", "125000"], ["fifty rupees", "50"], ["Paid 6,499 + 350 for seat", "6499|350"], ["6 + 350 people", ""], ["order no 4821 Rs 500", "500"], ["paid for 2 Rs 500", "500"], ["500 rs 2 din pehle diye", "500"], ["₹1-2 lakh", "100000|200000"], ["went from 1450 to 1800 rupees", "1450|1800"], ["Rs.2 lakh 50 thousand", "250000"], ["500 keyboards", ""], ["$1.2k", "usd:1200"], ["two hundred dollars", "usd:200"], ["1 lakh aur 500 log", "100000"], ["twenty-five hundred rupees", "2500"], ["The flat number is 1204", ""], ["bill number 4821", ""], ["total 5 items", ""], ["fee for 2026", ""], ["price dropped 10 times", ""], ["pay by 5 pm", ""], ["pay 12/12", ""],
  ]],
  ["date", D, [
    ["12th Dec.", "2026-12-12"], ["12-Dec", "2026-12-12"], ["12/12/26", "2026-12-12"], ["2026/12/12", "2026-12-12"], ["12 dec2026", "2026-12-12"], ["12dec", "2026-12-12"], ["Dec-12", "2026-12-12"], ["12/Dec/2026", "2026-12-12"], ["12 & 13 December", "2026-12-12|2026-12-13"], ["12-15 December", "2026-12-12|2026-12-15"], ["12 to 15 December", "2026-12-12|2026-12-15"],
    ["12 and 15 December 2026", "2026-12-12|2026-12-15"], ["December 12-15", "2026-12-12|2026-12-15"], ["31/02/2026", ""], ["12/13/2026", ""], ["2026-12-12T10:30", "2026-12-12"], ["12 disambar", "2026-12-12"], ["5 janwari", "2027-01-05"], ["15 agast", "2026-08-15"], ["by 5 may", "2027-05-05"], ["5 may ko", "2027-05-05"], ["may 5 people come", ""], ["5 may come", ""], ["on 3 mar 2026", "2026-03-03"], ["5 mar gaye", ""],
    ["1/2 kg", ""], ["on 12 December 2000 rupees were deducted", "2026-12-12"], ["Friday,12 December", "2026-12-12"], ["Exam on 12, 14 and 16 January", "2027-01-12|2027-01-14|2027-01-16"], ["10/10 would come again", ""], ["paid on 10/10", "2026-10-10"], ["10/10 ko diya", "2026-10-10"], ["room 5, 12 December", "2026-12-12"], ["1/2 litre milk", ""], ["3/4 of the money", ""], ["9/10 rating", ""], ["rated 4/5", ""], ["1/2 cup", ""], ["24/7", ""], ["2/3 rooms", ""], ["Dec 12, 2026", "2026-12-12"], ["the 12th of December, 2026", "2026-12-12"], ["12 . 12 . 2026", ""], ["12-12-26", "2026-12-12"], ["Dec 12 at 5 pm", "2026-12-12"], ["12 December, 5 pm", "2026-12-12"], ["12 December 20 people", "2026-12-12"], ["*12 December*", "2026-12-12"], ["**12** December", "2026-12-12"], ["12\u00a0December", "2026-12-12"], ["12 दिसंबर", "2026-12-12"], ["१२ दिसंबर २०२६", "2026-12-12"], ["12 Decmeber", "2026-12-12"], ["29 February 2028", "2028-02-29"], ["29/2/2027", ""], ["12\u201112\u20112026", "2026-12-12"],
    ["Sat 12 Dec", "2026-12-12"], ["1st jan", "2027-01-01"], ["Jan 1st", "2027-01-01"], ["31st December 2026.", "2026-12-31"], ["02/01/2027", "2027-01-02"], ["Dec 2026", ""], ["12.12.26", "2026-12-12"], ["order 12 December", "2026-12-12"], ["3 marks", ""], ["7 decent people", ""], ["2 mayor", ""], ["5 augmented", ""], ["12 Dec–15 Dec", "2026-12-12|2026-12-15"], ["10 October to 12 December", "2026-10-10|2026-12-12"], ["12Dec2026", "2026-12-12"], ["12-DEC-26", "2026-12-12"], ["12/12", "2026-12-12"],
  ]],
  ["time", H, [
    ["5pm-7pm", "17:00|19:00"], ["5-7 pm", "17:00|19:00"], ["5 to 7 pm", "17:00|19:00"], ["10am to 12pm", "10:00|12:00"], ["17:30 hrs", "17:30"], ["1730 hrs", "17:30"], ["sade 5 baje", "05:30?"], ["saade paanch baje", "05:30?"], ["sava 5 baje", "05:15?"], ["paune 5 baje", "04:45?"], ["dedh baje", "01:30?"], ["dhai baje", "02:30?"], ["paanch baje", "05:00?"], ["at noon", "12:00"], ["midnight", "00:00"], ["12 noon", "12:00"], ["12 midnight", "00:00"], ["half past five", "05:30?"], ["5:30", "05:30?"], ["5.30pm", "17:30"], ["05:30 PM", "17:30"], ["12 am", "00:00"], ["12 pm", "12:00"], ["shaam 5 baje", "17:00"], ["raat 12 baje", "00:00"], ["raat ke 10 baje", "22:00"], ["10:30 baje", "10:30?"], ["5 pm.", "17:00"], ["5:30-6:30 pm", "17:30|18:30"], ["10:30 IST", "10:30?"], ["9-5 job", ""], ["ratio 16:9", ""], ["I am 5", ""], ["5 amazing", ""], ["11 am-1 pm", "11:00|13:00"], ["11-1 pm", "11:00|13:00"], ["*5 pm*", "17:00"], ["5 PM IST", "17:00"], ["सुबह 9 बजे", "09:00"], ["साढ़े 5 बजे", "05:30?"], ["25:30", ""], ["5:75", ""],
  ]],
  ["reference", R, [
    ["orders 48213 and 48214", "48213|48214"], ["Order nos. 48213, 48214", "48213|48214"], ["Ticket#48213", "48213"], ["order-id 48213", "48213"], ["order_id: 48213", "48213"], ["orderId 48213", "48213"], ["Order ID:- 48213", "48213"], ["order ID → 48213", "48213"], ["Order ID (48213)", "48213"], ['order "48213"', "48213"], ["order ID\n48213", "48213"], ["UTR 123456789012", "123456789012"], ["UTR no. 12345678", "12345678"], ["FIR no. 123/2026", "1232026"], ["loan no 88123", "88123"], ["IMEI 356938035643809", "356938035643809"], ["serial number SN12345", "SN12345"], ["meter no. 778812", "778812"], ["model no. 45321", "45321"], ["connection no 99120", "99120"], ["case 12345", "12345"], ["refund id 99120", "99120"], ["SBIN0001234", "SBIN0001234"], ["GSTIN 27AAPFU0939F1ZV", "27AAPFU0939F1ZV"], ["MH 12 AB 1234", "MH12AB1234"], ["DL-3C-AB-1234", "DL3CAB1234"], ["flight 6E-203", "6E203"], ["train 12951", "12951"], ["parcel AWB 77120934455", "77120934455"], ["order kh 48213", ""], ["order id kh 48213", "KH48213"], ["order KH 48213", "KH48213"], ["Order #KH-48213.", "KH48213"], ["order KH-48213,", "KH48213"], ["order KH\u201148213", "KH48213"], ["order\u200b KH-48213", "KH48213"], ["**KH-48213**", "KH48213"], ["_KH-48213_", "KH48213"], ["order `KH-48213`", "KH48213"], ["Order number is: KH-48213", "KH48213"], ["my order, KH-48213, is late", "KH48213"], ["order no. is 4821", "4821"], ["order placed on 12 December for 4999", ""], ["order of 5000 rupees", ""], ["order 2026", ""], ["order worth 50000", ""], ["covid19", ""], ["COVID-19", ""], ["iPhone 15 Pro", ""], ["iPhone15", ""], ["pin 400001", ""], ["pin code 400001", ""], ["call 9876543210", ""], ["phone number 9876543210", ""], ["mobile no. 98765 43210", ""], ["booking 4 rooms", ""], ["ticket price 1500", ""], ["ticket 1500 rs", ""], ["flat B-204", ""], ["100ml", ""], ["1080p", ""], ["500mg", ""], ["A4 paper", ""], ["5G", ""], ["Section 138", ""], ["form 26AS", ""], ["order KH-48213/2", "KH482132"], ["https://x.com/orders/48213", ""], ["order ref: ABC/12/345", "ABC12345"], ["Order Id KH48213 & KH48214", "KH48213|KH48214"], ["ऑर्डर नंबर 48213", "48213"], ["order number 48213 hai", "48213"], ["mera order 48213", "48213"], ["Ref: 48213", "48213"], ["complaint number is CMP 12345", "CMP12345"], ["order ending 8213", ""], ["order no KH-48213-A", "KH48213A"], ["500rs", ""], ["name@example.com", ""], ["ravi@okbank", "RAVI@OKBANK"], ["@brand", ""], ["a@b", "A@B"],
  ]],
];
test("a part of a range is quoted together with the words that give its meaning", () => {
  const quotes = (found: { quote: string }[]) => found.map((f) => f.quote);
  expect(quotes(findTimes("Come at 5-6 pm"))).toEqual(["5-6 pm", "6 pm"]);
  expect(quotes(findDates("Closed 29th and 30th December", T))).toEqual(["29th and 30th December", "30th December"]);
  expect(quotes(findDates("Open December 12-15", T))).toEqual(["December 12", "December 12-15"]);
  expect(quotes(findAmounts("Pay ₹1-2 lakh"))).toEqual(["₹1-2 lakh", "2 lakh"]);
  expect(quotes(findAmounts("Pay ₹500-700"))).toEqual(["₹500", "700"]);
});

describe.each(cases)("%s", (_, read, list) => {
  test.each(list)("%s", (text, wanted) => expect(read(text)).toBe(wanted));
});

// The same fact written in two random ways must be "kept". Another value must never be "kept".
let seed = 2026;
const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
const pick = <X>(list: X[]) => list[random(list.length)];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const two = (n: number) => String(n).padStart(2, "0");
const SMALL = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const spell = (n: number): string =>
  n >= 100_000 ? `${spell(Math.floor(n / 100_000))} lakh ${spell(n % 100_000)}` : n >= 1000 ? `${spell(Math.floor(n / 1000))} thousand ${spell(n % 1000)}`
  : n >= 100 ? `${SMALL[Math.floor(n / 100)]} hundred ${spell(n % 100)}` : n >= 20 ? `${TENS[Math.floor(n / 10)]} ${SMALL[n % 10]}` : SMALL[n];
const WRITE: Record<string, { make: () => number[]; ways: ((v: number[]) => string)[] }> = {
  amount: {
    make: () => [10 + random(pick([90, 900, 90_000, 9_000_000]))],
    ways: [
      ([n]) => `₹${n}`, ([n]) => `Rs. ${n.toLocaleString("en-IN")}`, ([n]) => `Rs ${n}/-`, ([n]) => `INR ${n}.00`, ([n]) => `${n} rupees`, ([n]) => `${n.toLocaleString("en-IN")}₹`, ([n]) => `*₹${n}*`,
      ([n]) => `${spell(n).replace(/ +/g, " ").trim()} rupees`, ([n]) => `Rupees ${spell(n).replace(/ +/g, " ").trim()} only`,
    ],
  },
  date: {
    make: () => [1 + random(28), 1 + random(12), 2026],
    ways: [
      ([d, m, y]) => `${d} ${MONTHS[m - 1]} ${y}`, ([d, m, y]) => `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`, ([d, m, y]) => `${two(d)}/${two(m)}/${y}`, ([d, m, y]) => `${two(d)}-${MONTHS[m - 1].slice(0, 3)}-${y}`,
      ([d, m, y]) => `${y}-${two(m)}-${two(d)}`, ([d, m, y]) => `${d}.${m}.${y}`, ([d, m, y]) => `the ${d}th of ${MONTHS[m - 1]} ${y}`, ([d, m]) => `**${d}** ${MONTHS[m - 1]} 2026`,
    ],
  },
  time: {
    make: () => [1 + random(11), pick([0, 15, 30, 45, 5])],
    ways: [([h, n]) => `${h}:${two(n)} pm`, ([h, n]) => `${h}.${two(n)}PM`, ([h, n]) => `${h + 12}:${two(n)}`, ([h, n]) => `${two(h)}:${two(n)} p.m.`],
  },
  reference: {
    make: () => [random(26), random(26), 10_000 + random(90_000)],
    ways: ["-", "_", "/", "", ".", "\u2011"].map((join) => ([a, b, n]: number[]) => `${String.fromCharCode(65 + a, 65 + b)}${join}${n}`),
  },
};
const FRAMES = ["Dear customer, about {}. Thank you.", "{}", "We noted {} today, sorry", "Update: ({})", "Aapka {} hai", "it is {}, please wait 5 days"];

test.each(Object.keys(WRITE))("2,000 random pairs: the same %s is kept, another one never is", (type) => {
  const { make, ways } = WRITE[type];
  const wrong: string[] = [];
  for (let i = 0; i < 2000; i++) {
    const value = make();
    const other = i % 2 ? value : make();
    const original = pick(ways)(value);
    const rewrite = pick(FRAMES).replace("{}", (type === "reference" ? "order ID " : "") + pick(ways)(other));
    const fact = typedFact("f", type as FactType, original, T);
    if (!fact) { wrong.push(`not read: ${original}`); continue; }
    const { status, rewriteQuote } = compareFacts({ kind: "other", mode: "basic", facts: [fact], original, rewrite, request: null, today: T }).results[0];
    const same = String(value) === String(other);
    if ((status === "kept") !== same || (rewriteQuote !== null && !rewrite.includes(rewriteQuote))) wrong.push(`${original} | ${rewrite} -> ${status}`);
  }
  expect(wrong).toEqual([]);
});

test("random messy text never breaks the engine, is hidden and put back exactly, and is read quickly", () => {
  const bits = ["₹", "Rs", " ", " ", "-", "/", ".", ",", ":", "5", "12", "2026", "48213", "order", "id", "may", "baje", "pm", "lakh", "do", "sade", "@", "KH", "_", "*", "दो", "५", "\u200b", "\n", "to", "December", "$", "😀", "refund", "[REF_1]", "(", "98765 43210"];
  let slowest = 0;
  for (let i = 0; i < 1500; i++) {
    const text = Array.from({ length: 1 + random(60) }, () => pick(bits)).join(pick(["", " "]));
    const start = performance.now();
    for (const f of [...findAmounts(text), ...findDates(text, T), ...findTimes(text), ...findReferences(text, T)]) {
      expect(text.slice(f.start, f.end)).toBe(f.quote);
      expect(f.value).not.toMatch(/NaN|undefined|Infinity|null/);
    }
    slowest = Math.max(slowest, performance.now() - start);
    const tokens: Tokens = new Map();
    expect(unmask(mask(text, tokens), tokens)).toBe(text);
  }
  expect(slowest).toBeLessThan(200);
});
