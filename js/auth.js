// ============================================================
// PACK PROFESSOR CANSADO — controle de acesso (barreira simples)
// ------------------------------------------------------------
// ATENÇÃO: isto é uma barreira fraca, não um login de verdade.
// O site é estático (GitHub Pages não tem login). A senha abaixo
// é o acesso único dos compradores, escolhido pelo dono (atemporal, sem ano).
// Para trocar o acesso:
//   1. Altere PACK_LOGIN_USER e PACK_LOGIN_PASSWORD abaixo.
//   2. Avise os compradores da nova senha pelo canal de venda.
// ============================================================
const PACK_LOGIN_USER = "professor";
const PACK_LOGIN_PASSWORD = "profcansado";

const PackAuth = {
  KEY: "pack-professor-cansado-auth",
  isLoggedIn() {
    try { return sessionStorage.getItem(this.KEY) === "1"; } catch (e) { return false; }
  },
  login(user, pass) {
    if (String(user || "").trim().toLowerCase() === PACK_LOGIN_USER &&
        String(pass || "") === PACK_LOGIN_PASSWORD) {
      try { sessionStorage.setItem(this.KEY, "1"); } catch (e) {}
      return true;
    }
    return false;
  },
  logout() {
    try { sessionStorage.removeItem(this.KEY); } catch (e) {}
  }
};
