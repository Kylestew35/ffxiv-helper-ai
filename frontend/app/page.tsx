import Chat from "@/components/Chat";

export default function Home() {
  return (
    <main
      className="min-h-screen bg-slate-950 text-white"
      style={{
        backgroundImage: "url('/chocobo-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="min-h-screen bg-slate-950/70">
        <Chat />
      </div>
    </main>
  );
}
