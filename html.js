// tekst veilig in HTML zetten: <, >, &, " en ' worden gewone tekens
// zo kan een naam als <script>...</script> geen code uitvoeren op de pagina
export function veilig(tekst) {
  return String(tekst)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
