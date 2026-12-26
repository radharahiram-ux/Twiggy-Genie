import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { GenieChat } from "@/components/GenieChat";

export default async function ChatPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <GenieChat
      user={{
        name: user.name,
        city: user.city,
        diet: user.diet,
        allergens: user.allergens,
        addressLine: user.addressLine,
        defaultBudget: user.defaultBudget,
      }}
    />
  );
}
