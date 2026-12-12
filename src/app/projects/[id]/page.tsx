import type { Metadata } from "next";
import { StatusView } from "@/components/projects/status-view";
import { Nav } from "@/components/site/nav";

export const metadata: Metadata = {
  title: "Project status",
};

export default async function ProjectStatusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <StatusView projectId={id} />
      </main>
    </>
  );
}
