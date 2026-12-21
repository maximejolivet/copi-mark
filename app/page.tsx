import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WatermarkTool from "@/components/WatermarkTool";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <WatermarkTool />
      <Footer />
    </div>
  );
}
