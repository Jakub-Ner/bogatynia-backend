import { generate_response } from "./utils";

const CHRISTMAS_WISHES_FORMATTING_PROMPT = `Jesteś narzędziem do formatowania tekstu życzeń bożonarodzeniowych w czysty, dobrze ustrukturyzowany Markdown.

Instrukcje:
1. Zachowaj wiernie całą treść życzeń, nie skracaj i nie parafrazuj.
2. Podziel tekst na akapity zgodnie z oryginalnym dokumentem.
3. Jeśli na początku znajduje się cytat biblijny lub motto, sformatuj go jako cytat Markdown (blockquote), używając "> ".
4. Jeśli na końcu znajduje się podpis (np. ksiądz, proboszcz), oddziel go od treści życzeń linią poziomą "---".
5. Nie dodawaj żadnych wyjaśnień ani komentarzy - zwróć jedynie markdown.
6. Nie dodawaj metadanych.

UWAGA:
1. Zignoruj informacje nagłówka/stopki dokumentu, takie jak nazwa i adres parafii, dane kontaktowe, konto bankowe, NIP/REGON itp.
2. Nie umieszczaj w tekście informacji o obrazku.
3. Zwróć wyłącznie treść życzeń.

<document do sformatowania>
{{document}}
</document do sformatowania>
`;

export async function formatChristmasWishesWithAI(rawText: string): Promise<string> {
  const prompt = CHRISTMAS_WISHES_FORMATTING_PROMPT.replace("{{document}}", rawText);
  const response = await generate_response(prompt);
  return response.replace(/```/g, "").trim();
}
