/*
 * Fundo do hero: wallpaper de Roraima (bandeira do estado, prédio moderno com
 * palmeiras e céu azul com o contorno do mapa). Por cima vão camadas de
 * gradiente em azul-marinho para o texto continuar legível.
 */

export default function HeroBackdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-photo" />
      <div className="backdrop-fade" />
    </div>
  );
}
