import { Suspense } from "react";
import { ClientEditor } from "@/components/client-editor";
import { Spinner } from "@/components/ui";

// /clientes/nuevo crea; /clientes/<id> ve y edita. useParams suspende (cacheComponents).
export default function ClientePage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ClientEditor />
    </Suspense>
  );
}
