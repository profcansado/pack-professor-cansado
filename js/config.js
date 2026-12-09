// ============================================================
// PACK PROFESSOR CANSADO — configuração do acesso
// ------------------------------------------------------------
// PREENCHER ANTES DE PUBLICAR O LOGIN NOVO (só o dono):
//   SUPABASE_URL e SUPABASE_ANON_KEY do projeto criado no
//   Supabase (Project Settings -> API). A `anon key` é pública
//   por desenho do Supabase; NUNCA coloque a service_role key
//   aqui (ela vive só nos segredos da Edge Function).
// AUTH_MODE: "supabase" (login por comprador). Enquanto a URL
// estiver com o valor de exemplo, o login mostra "em
// configuração" e ninguém entra — de propósito.
// SERVE_DATA: false = dados públicos como hoje (fase 1).
// true = dados servidos só para quem está logado (fase 2,
// exige o bucket privado `pack-data` — ver supabase/README.md).
// ============================================================
window.PACK_CONFIG = {
  SUPABASE_URL: "https://SEU-PROJETO.supabase.co",
  SUPABASE_ANON_KEY: "SUA-CHAVE-ANONIMA",
  AUTH_MODE: "supabase",
  SERVE_DATA: false
};
