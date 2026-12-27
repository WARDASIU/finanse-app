# Finanse na iPhone'a

Aplikacja iOS (16+) z tym samym kodem co PWA: Xcode pakuje `index.html` i `app.js` z katalogu wyżej, więc zmiana w nich trafia do obu wersji. Swift dokłada tylko to, czego strona na iPhonie nie umie:

- dane w pliku aplikacji zamiast w localStorage,
- **Udostępnij → Finanse** dla plików CSV,
- kopia zapasowa przez systemowe „Udostępnij”, wibracje, przesunięcie od lewej krawędzi = wstecz.

## Instalacja

**Mac:** otwórz `ios/Finanse.xcodeproj` (Xcode 16+), w *Signing & Capabilities* wybierz swój zespół (Apple ID), podłącz iPhone'a i naciśnij ▶.

**Bez Maca:** GitHub → *Actions* → *iOS* → ostatni przebieg → pobierz jeden z plików `Finanse-ipa-…`, rozpakuj i wgraj `Finanse.ipa` programem, który podpisze ją Twoim Apple ID (np. Sideloadly).

Przy darmowym Apple ID aplikacja działa 7 dni, potem trzeba ją wgrać ponownie (na wierzch, bez usuwania, żeby zostały dane). Konto Apple Developer (płatne) wydłuża to do roku i daje TestFlight oraz App Store.

## Przeniesienie danych z Androida

Android: *Dane → Skopiuj kopię zapasową*, prześlij tekst na iPhone'a. iPhone: *Dane → Przywróć z kopii* → wklej.
