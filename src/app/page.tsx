import { redirect } from "next/navigation";
import { products } from "@/data/products";

export default function Home() {
  redirect(`/itm/${products[0].itemNumber}`);
}
