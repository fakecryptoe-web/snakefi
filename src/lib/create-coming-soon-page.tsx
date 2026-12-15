import { ComingSoonPage } from "@/components/shell/ComingSoonPage";

export function createComingSoonPage(title: string, description: string) {
  return function Page() {
    return <ComingSoonPage title={title} description={description} />;
  };
}