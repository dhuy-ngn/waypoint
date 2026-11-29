import { APP_NAME } from "@waypoint/constants/app";

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center p-6">
      <h1 className="text-2xl font-semibold">{APP_NAME}</h1>
    </main>
  );
}
