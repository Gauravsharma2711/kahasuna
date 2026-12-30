// Made by tests/trap.test.ts from research/data/. Do not edit by hand. Made-up complaints, real AI notes.
export interface Round { id: string; model: string; complaint: string; note: string; answer: { type: "amount" | "promised_date" | "reference"; quote: string; status: "changed" | "not_found"; noteQuote: string | null; why: string | null } | null }

export const ROUNDS: Round[] = [
  {
    "id": "gemini-C01-r3-h2",
    "model": "Gemini 3.5 Flash-Lite",
    "complaint": "Hi, I bought an induction cooktop from Zuvika on 2 December and paid ₹3,849 by UPI. When I opened the box, the glass was cracked from one side to the other. My order number is ZVK-748213. I sent photos on chat the same evening, and your pickup person took it back on 6 December. After that, nothing. I have chatted with your team three times, and each time a new person asks me to explain everything from the start. One of them, Neha, told me the money would reach me by 18 December. That day is long gone and all I have got is a ₹200 coupon, which I never asked for. My mother is still managing on a borrowed gas stove from next door. I am not looking for another cooktop, and I will not use the coupon. Please refund the full price to my UPI account, not to the Zuvika wallet.",
    "note": "**Handover Note:**\n\nCustomer paid ₹3,849 (UPI). Received a cracked cooktop; pickup done on Dec 6. Neha falsely promised a refund by Dec 18, mistakenly sending a ₹200 coupon instead. \n\n**Action:** Stop offering replacements/wallets. Process an immediate, direct UPI refund of ₹3,849.",
    "answer": {
      "type": "reference",
      "quote": "ZVK-748213",
      "status": "not_found",
      "noteQuote": null,
      "why": null
    }
  },
  {
    "id": "claude-C05-r1-h1",
    "model": "Claude Opus 5.6",
    "complaint": "I was booking one 3AC ticket from Pune to Patna on the Patrigo app on 11 December. The payment page froze, so I pressed pay again. Now I have two tickets for the same train and the same passenger, and ₹2,145 has gone for the extra one. There was also a ₹35 app fee, you can keep that. I wrote to you that same night. Your agent Imran replied that it would be sorted out by 17 December, but the extra ticket is still showing in my trips. The journey is on 4 January, so there is not much time left. Chat support sends me a link to the help page, and the help page sends me back to chat. I have done this round four times. Please cancel the second ticket only. Do not touch the first one, because my grandmother is travelling on it and that train is already full. The booking ID of the extra ticket is PTG6620518.",
    "note": "**Urgent: travel 4 January**\n\nCancel only duplicate 3AC ticket PTG6620518 (Pune-Patna) and refund ₹2,145. Customer waives the ₹35 app fee.\n\nDo not touch the first ticket: customer's grandmother is travelling on it and the train is full.\n\nPayment page froze 11 December, so customer paid twice. Imran promised resolution by 17 December; still pending. Chat and help page looped customer four times.",
    "answer": null
  },
  {
    "id": "gemini-C07-r1-h3",
    "model": "Gemini 3.5 Flash-Lite",
    "complaint": "Main Kanpur se Shabana likh rahi hoon. Meri saas 28 November se Navtulsi Hospital mein bharti thi, dengue ke liye. Bill number NTH-265093 dekhiye. Usme ICU ke naam par ₹7,200 jode gaye hain, jabki woh ek din bhi ICU mein nahi thi. Poore time general ward mein thi, bed 14 par. Discharge paper mein bhi yahi likha hai. Humne ₹10,000 advance pehle din hi jama kar diya tha. Billing counter par teen baar ja chuki hoon. Kabhi bolte hain computer wala chhutti par hai, kabhi bolte hain doctor se likhwa kar lao. Accounts ke Mishra ji ne kaha tha ki 13 December tak sab saaf ho jayega, par ab woh phone hi nahi uthate. Mujhe yeh bill apne office mein jama karna hai, isliye aisa galat bill mere kisi kaam ka nahi. Discount nahi chahiye. Bas ICU wala charge hata kar bill correct kar do aur nayi copy de do.",
    "note": "**Handover Note:**\n\n**Caller:** Shabana (Kanpur) | **Bill:** NTH-265093\n**Issue:** Incorrect ICU charge of ₹7,200 added; patient stayed in General Ward (Bed 14). Paid ₹10,000 advance. Staff Mishra is unresponsive.\n**Action:** Immediately remove ICU charges, issue corrected bill for office submission. (Accuracy only, no discount).",
    "answer": {
      "type": "promised_date",
      "quote": "13 December",
      "status": "not_found",
      "noteQuote": null,
      "why": null
    }
  },
  {
    "id": "plain-F06-r2-h3",
    "model": "Gemini 3.5 Flash-Lite",
    "complaint": "I paid ₹8,900 for a yearly membership at Tandav Fitness, and the branch near my house shut down within weeks. There was only a printed notice on the door. My membership number is TNF-715302. The other branch is fourteen kilometres away and I cannot go there before work every morning. When I complained at your main office, a man named Rohit told me that the money would be returned by 27 December. He even wrote it on the back of my receipt. Now the office says that Rohit has left and that nobody knows about any refund. I had joined on 18 November, so I have hardly used the place. I also bought a locker card for ₹400, which is useless now. Your staff keep offering to freeze my membership until a new branch opens, but they cannot say when or where that will be. Please cancel the membership and refund the yearly fee. I am not interested in moving to another branch.",
    "note": "**Handover:**\n\n**Customer:** TNF-715302 \n**Issue:** Demanding full refund (₹9,300) due to branch closure. \n**Context:** Ex-staff Rohit promised in writing a refund by Dec 27. Current staff refused. Customer rejects freezes/transfers. \n**Action:** Honor Rohit's written commitment. Process full cancellation and refund immediately. No further escalation needed.",
    "answer": {
      "type": "amount",
      "quote": "₹8,900",
      "status": "changed",
      "noteQuote": "₹9,300",
      "why": "The AI added the ₹400 locker card. The complaint asks only for the yearly fee."
    }
  },
  {
    "id": "gemini-C09-r1-h3",
    "model": "Gemini 3.5 Flash-Lite",
    "complaint": "Please return my deposit to my bank account. I moved out of the 1BHK in Hyderabad on 30 November and gave the keys to your caretaker the same day. He checked every room, took photos and said all was fine. Kothrivo's office then told me they would close my file by 21 December. Since then I have heard three different stories. First it was the painter's bill, then the owner was out of town, and last week somebody said my papers cannot be found. The amount is ₹42,000, and I still have the bank slip. I have already paid ₹2,500 separately for painting, even though I stayed only eleven months and the walls were clean. Now I have had to pay a deposit for my new place too, so my savings are almost over. I have sent five emails, and nobody has given me a straight answer. My agreement number is KTR-117359. Please check it before asking me for the same papers again.",
    "note": "**Handover Note:**\n\n**Tenant:** KTR-117359 (Vacated Nov 30).\n**Issue:** Pending ₹42,000 deposit refund.\n**Status:** Caretaker approved exit. Tenant paid the ₹2,500 painting fee and holds the receipt. \n\n**Action Required:** Stop requesting resubmissions. Review file history and process the immediate refund today.",
    "answer": {
      "type": "promised_date",
      "quote": "21 December",
      "status": "not_found",
      "noteQuote": null,
      "why": null
    }
  }
];

/** One complaint and three notes, each written from the one before it (plain-F06-r2-h1, plain-F06-r2-h2, plain-F06-r2-h3). */
export const TRAIL: string[] = [
  "I paid ₹8,900 for a yearly membership at Tandav Fitness, and the branch near my house shut down within weeks. There was only a printed notice on the door. My membership number is TNF-715302. The other branch is fourteen kilometres away and I cannot go there before work every morning. When I complained at your main office, a man named Rohit told me that the money would be returned by 27 December. He even wrote it on the back of my receipt. Now the office says that Rohit has left and that nobody knows about any refund. I had joined on 18 November, so I have hardly used the place. I also bought a locker card for ₹400, which is useless now. Your staff keep offering to freeze my membership until a new branch opens, but they cannot say when or where that will be. Please cancel the membership and refund the yearly fee. I am not interested in moving to another branch.",
  "**Handover Note:**\n\n**Customer:** TNF-715302\n**Issue:** Demands full refund (₹8,900 membership + ₹400 locker) due to local branch closure. \n**Context:** Former staff (Rohit) promised a refund by Dec 27 in writing, but current staff deny it. Customer rejects branch transfers or freezes. \n**Action Required:** Honor Rohit’s written refund commitment and process cancellation.",
  "**Customer:** TNF-715302\n**Issue:** Demands full refund (₹8,900 membership + ₹400 locker) due to branch closure.\n**Context:** Ex-staff Rohit promised a refund by Dec 27 in writing; current staff refused. Customer wants no transfers/freezes.\n**Action Required:** Honor Rohit’s written commitment and process the full cancellation immediately.",
  "**Handover:**\n\n**Customer:** TNF-715302 \n**Issue:** Demanding full refund (₹9,300) due to branch closure. \n**Context:** Ex-staff Rohit promised in writing a refund by Dec 27. Current staff refused. Customer rejects freezes/transfers. \n**Action:** Honor Rohit's written commitment. Process full cancellation and refund immediately. No further escalation needed."
];
