import { redirect } from "next/navigation";

export default async function TeamIndividualRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/team/${id}`);
}
