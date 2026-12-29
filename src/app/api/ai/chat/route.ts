import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

interface PackageDoc {
  _id: unknown;
  title?: string;
  category?: string;
  pricePerGuest?: number;
  minGuests?: number;
  maxGuests?: number;
  shortDescription?: string;
  menuItems?: Array<string | { name?: string }>;
  isArchived?: boolean;
}

function parseGuestCount(text: string): number | null {
  const match = text.match(/(\d{1,5})\s*(?:guests?|people|persons?|pax)/i);
  if (match) return Number(match[1]);
  return null;
}

function parseBudgetBdt(text: string): number | null {
  const perGuestMatch = text.match(
    /(?:under|below|max|within|budget)?\s*(?:৳|bdt|tk)?\s*([\d,]+)\s*(?:\/\s*(?:guest|person)|per\s*(?:guest|person))/i
  );
  if (perGuestMatch) {
    return Number(perGuestMatch[1].replace(/,/g, ""));
  }
  const totalMatch = text.match(/(?:budget|under|within|max)\s*(?:৳|bdt|tk)?\s*([\d,]+)/i);
  if (totalMatch) {
    return Number(totalMatch[1].replace(/,/g, ""));
  }
  return null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const messages: IncomingMessage[] = Array.isArray(body.messages)
      ? body.messages
      : [];

    const lastUser = [...messages]
      .reverse()
      .find((m) => m.role === "user" && typeof m.text === "string");
    const prompt = (lastUser?.text || "").trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    const q = prompt.toLowerCase();

    // 1. Booking & Payment FAQ (matches CaterPro's exact Pay After Service Completion workflow)
    if (
      /book|pay|payment|stripe|cancel|refund|deposit|advance|quotation|how does it work|how do/i.test(
        q
      ) &&
      !/suggest|recommend|package|menu|wedding|birthday|corporate|bbq|brunch|gala/i.test(q)
    ) {
      const reply = [
        "Here is how **CaterPro bookings & payments** work:",
        "- **1. Choose a package**: Pick any live catering package with a fixed **BDT (৳)** price per person.",
        "- **2. Submit a booking request**: Enter your event date, venue, and guest count. The backend automatically calculates the exact total (`price per guest × guest count`).",
        "- **3. Manager review**: The Catering Manager accepts or rejects your request based on availability. No advance payment or deposit is required.",
        "- **4. Event delivery**: Track progress through **Confirmed → Preparation → In Progress → Completed**.",
        "- **5. Pay after completion**: Once the manager marks your event **Completed**, the full payment unlocks securely via **Stripe Checkout**.",
        "- **6. Review & PDF**: After server-side verification marks the booking **Paid**, you can leave a review and download/print your PDF summary.",
        "- You can cancel a booking request anytime while it is still **Pending**.",
      ].join("\n");

      return NextResponse.json({ reply, recommendations: [] });
    }

    // 2. Role / Partner / Manager FAQ
    if (/manager|partner|become|admin|role|register|sign up/i.test(q) && !/package|menu/i.test(q)) {
      const reply = [
        "CaterPro supports three roles:",
        "- **Customer**: Default role on sign-up. Browse packages, save favorites to your Wishlist, submit booking requests, pay after completion, and leave reviews.",
        "- **Catering Manager**: Approved/promoted by an Admin. Manages packages with inline menus, reviews booking requests, updates confirmed event progress, and views the Event Calendar & verified revenue.",
        "- **Admin**: Oversees users, catering managers, categories, packages, bookings, transactions, and MongoDB-aggregated platform analytics.",
      ].join("\n");

      return NextResponse.json({ reply, recommendations: [] });
    }

    // 3. Live Package Recommendations from MongoDB
    const db = await getDb();
    const docs = (await db
      .collection("packages")
      .find({ isArchived: { $ne: true }, isAvailable: { $ne: false } })
      .sort({ createdAt: -1 })
      .toArray()) as PackageDoc[];

    if (docs.length === 0) {
      return NextResponse.json({
        reply:
          "There are no live catering packages published yet. Once Catering Managers add packages, I can recommend the best match for your event, guest count, and budget!",
        recommendations: [],
      });
    }

    const guests = parseGuestCount(q);
    const parsedBudget = parseBudgetBdt(q);
    const isPerGuestBudget = /\/\s*(?:guest|person)|per\s*(?:guest|person)/i.test(q);
    const maxPerGuest =
      parsedBudget !== null
        ? isPerGuestBudget
          ? parsedBudget
          : guests && guests > 0
            ? parsedBudget / guests
            : parsedBudget <= 5000
              ? parsedBudget
              : null
        : null;

    const words = q
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !["for", "the", "and", "with", "under", "budget", "guests", "guest", "best", "suggest", "recommend", "package", "packages", "party", "event", "option"].includes(w));

    const scored = docs.map((pkg) => {
      const price = Number(pkg.pricePerGuest || 0);
      const minG = Number(pkg.minGuests || 1);
      const maxG = Number(pkg.maxGuests || 10000);
      const menuText = (pkg.menuItems || [])
        .map((m) => (typeof m === "string" ? m : m?.name || ""))
        .join(" ")
        .toLowerCase();
      const haystack = `${pkg.title || ""} ${pkg.category || ""} ${pkg.shortDescription || ""} ${menuText}`.toLowerCase();

      let score = 0;
      for (const w of words) {
        if (haystack.includes(w)) score += 3;
      }
      if (guests !== null && guests >= minG && guests <= maxG) {
        score += 2;
      }
      if (maxPerGuest !== null && price > 0) {
        if (price <= maxPerGuest) score += 2;
        else score -= 1;
      }
      return { pkg, score };
    });

    scored.sort((a, b) => b.score - a.score || Number(a.pkg.pricePerGuest || 0) - Number(b.pkg.pricePerGuest || 0));
    const topMatches = scored.slice(0, 3).map((s) => s.pkg);

    const recommendations = topMatches.map((pkg) => ({
      _id: String(pkg._id),
      title: String(pkg.title || "Catering Package"),
      category: String(pkg.category || "Catering"),
      pricePerGuest: Number(pkg.pricePerGuest || 0),
    }));

    const bulletLines = topMatches.map((pkg) => {
      const price = Number(pkg.pricePerGuest || 0);
      const est = guests ? ` · Est. **৳${(price * guests).toLocaleString()} BDT** for ${guests} guests` : "";
      return `- **${pkg.title}** (${pkg.category}) — **৳${price.toLocaleString()}/guest**, min. ${pkg.minGuests || 1} guests${est}`;
    });

    const intro =
      guests && maxPerGuest
        ? `Based on **${guests} guests** and your target budget (~**৳${Math.round(maxPerGuest).toLocaleString()}/guest**), here are the best live matches:`
        : guests
          ? `Here are the top catering packages from our live menu for **${guests} guests**:`
          : "Here are our top matching catering packages from the live menu:";

    const fallbackReply = [
      intro,
      ...bulletLines,
      "",
      "Tap any package badge below to inspect the full menu and request a booking — **no payment is required until your event is completed**.",
    ].join("\n");

    // 4. Optional Gemini API generation grounded strictly on live MongoDB packages
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const liveCatalog = docs
          .slice(0, 12)
          .map((p) => {
            const items = (p.menuItems || [])
              .slice(0, 8)
              .map((m) => (typeof m === "string" ? m : m?.name || ""))
              .filter(Boolean)
              .join(", ");
            return `- ${p.title} (${p.category}): ৳${Number(p.pricePerGuest || 0)}/guest, guests ${p.minGuests || 1}-${p.maxGuests || 1000}${items ? `, dishes: ${items}` : ""}`;
          })
          .join("\n");

        const systemPrompt = [
          "You are CaterPro Assistant, a helpful catering concierge for a Bangladesh-based platform using BDT (৳).",
          "Use ONLY the live packages listed below when recommending packages or prices. Never invent prices, discounts, or availability.",
          "Payment model: Pay After Service Completion via Stripe Checkout (no advance/partial payment, no negotiation).",
          "Keep answers concise, friendly, and formatted with short bullet points.",
          "LIVE PACKAGES:",
          liveCatalog,
        ].join("\n");

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: messages.slice(-6).map((m) => ({
                role: m.role === "assistant" ? "model" : "user",
                parts: [{ text: String(m.text || "") }],
              })),
              generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 450,
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const aiText =
            geminiData?.candidates?.[0]?.content?.parts
              ?.map((part: { text?: string }) => part?.text || "")
              .join("")
              .trim() || "";
          if (aiText) {
            return NextResponse.json({
              reply: aiText,
              recommendations,
              provider: "gemini",
            });
          }
        }
      } catch (geminiErr) {
        console.error("Gemini API fallback triggered:", geminiErr);
      }
    }

    return NextResponse.json({
      reply: fallbackReply,
      recommendations,
      provider: "catalog",
    });
  } catch (err) {
    console.error("POST /api/ai/chat error:", err);
    return NextResponse.json(
      { error: "Unable to process your request right now. Please try again." },
      { status: 500 }
    );
  }
}
