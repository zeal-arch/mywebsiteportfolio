import "../style/cat-lab.css";
import CatLabPage from "@/components/cat-lab/CatLabPage";


export const metadata = {
  title: "Cat Asset Lab · Zealous Sebastian",
  description:
    "Internal tool: compare all GLB cat assets — inspect animations, mesh counts, and materials before picking the walking mascot.",
};

export default function Page() {
  return <CatLabPage />;
}
