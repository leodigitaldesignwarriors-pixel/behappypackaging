import { siteConfig } from "@/data/site";

// Settings for the static box template generator in public/box-template-generator.
// Its quote form uses the same Web3Forms key as the other forms on this site.
export const dynamic = "force-static";

export function GET() {
  const settings = {
    web3formsKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "",
    contactEmail: siteConfig.contact.email,
  };
  return new Response(`window.SITE = ${JSON.stringify(settings)};\n`, {
    headers: { "Content-Type": "application/javascript; charset=utf-8" },
  });
}
