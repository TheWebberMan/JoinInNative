# JoinIn – Mobil-app (Expo / React Native)

Mobil-versionen af JoinIn. Porteret fra [JoinInWeb](https://github.com/TheWebberMan/JoinInWeb) og bruger samme backend, [JoinInNESTJS](https://github.com/TheWebberMan/JoinInNESTJS).

> 📘 **Den samlede guide ligger i [JoinInNESTJS/README.md](https://github.com/TheWebberMan/JoinInNESTJS#readme).**
> Der står alt om projektet: arkitektur, endpoints, testbrugere og hvordan backend og database startes.

## Kør mobil-appen lokalt

Start backenden først (se den samlede guide). Derefter:

```bash
npm install
npx expo start              # scan QR-koden med Expo Go
```

Telefonen skal være på samme wifi som computeren. Appen finder selv computerens IP og kalder `http://<ip>:3000`.
Virker det ikke, så sæt adressen i en `.env`-fil:

```
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000
```

Log ind med `anna@joinin.test` / `Test1234`.

## Struktur

```
src/
  app/            ← skærme (Expo Router, én Stack med login / logget ind / admin)
  components/     ← EventCard, EventForm, ui (knapper, felter, toast)
  lib/            ← api, auth (token i SecureStore), typer – næsten 1:1 fra JoinInWeb/lib
```
