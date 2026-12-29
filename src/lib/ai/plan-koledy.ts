import { generate_response } from "./utils";

const PLAN_KOLEDY_FORMATTING_PROMPT = `Jesteś narzędziem do formatowania dokumentów. Twoim zadaniem jest sformatowanie tekstu planu kolędy (planu odwiedzin duszpasterskich) w czysty, dobrze ustrukturyzowany Markdown.

Instrukcje:
1. Sformatuj dokument zgodnie z poprawną składnią Markdown.
2. Nagłówek dokumentu (np. "PLAN KOLĘDY 2027") sformatuj jako nagłówek H2.
3. Każdy dzień/termin kolędy sformatuj jako nagłówek H3, np. "### Środa, 30 XII 2026, od 16.00".
4. Ulice i adresy przypisane do danego dnia umieść jako listę punktowaną pod odpowiednim nagłówkiem. Zachowaj podział na ulice oraz informacje o numerach domów (np. "Mickiewicza nr parzyste od nr 10 do nr 28").
5. Zachowaj oryginalne daty, godziny i nazwy ulic. Nie pomijaj żadnych terminów ani ulic.
6. Nie dodawaj żadnych wyjaśnień ani komentarzy - zwróć jedynie markdown.
7. Nie dodawaj metadanych.

UWAGA:
1. Często w nagłówku/stopce znajdują się informacje o parafii, księdzu, koncie bankowym, kontakcie, numerach NIP/REGON itp. Zignoruj te informacje i nie umieszczaj ich w sformatowanym dokumencie.
2. Upewnij się, że w wyniku znajduje się wyłącznie plan kolędy.

<przykład sformatowanego dokumentu>
## Plan Kolędy 2027

### Środa, 30 XII 2026, od 16.00
- Górnicza
- Mickiewicza nr parzyste od nr 10 do nr 28

### Sobota, 2 I 2027, od 14.00
- Słoneczna
- Łąkowa
- Rolnicza
- Lipowa
</przykład sformatowanego dokumentu>

<document do sformatowania>
{{document}}
</document do sformatowania>
`;

export async function formatPlanKoledyWithAI(rawText: string): Promise<string> {
  const prompt = PLAN_KOLEDY_FORMATTING_PROMPT.replace("{{document}}", rawText);
  const response = await generate_response(prompt);
  return response.replace(/```/g, "").trim();
}
