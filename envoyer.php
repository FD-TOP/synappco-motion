<?php
/* Formulaire de contact : envoie le message à l'adresse ci-dessous et répond en JSON à assets/app.js. */
const DESTINATAIRE = 'contact@synappco.com';
const EXPEDITEUR   = 'contact@synappco.com'; // doit être une adresse du domaine hébergé

header('Content-Type: application/json; charset=utf-8');

function fin(int $code, bool $ok): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok]);
    exit;
}
function champ(string $nom, int $max = 200): string {
    $v = $_POST[$nom] ?? '';
    return is_string($v) ? mb_substr(trim($v), 0, $max) : '';
}
function ligne(string $nom): string { // valeur sur une seule ligne
    return trim(preg_replace('/[\r\n\t]+/', ' ', champ($nom)));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fin(405, false);
if (champ('site_web') !== '') fin(200, true); // champ caché rempli : robot

$objets = [
    'business' => 'Accompagnement business', 'international' => 'Accompagnement business international',
    'carrieres' => 'Carrières', 'partenaire' => 'Devenir partenaire', 'presse' => 'Relations presse',
    'support' => 'Support client', 'donnees' => 'Données personnelles', 'autre' => 'Autre',
];
$objet   = $objets[ligne('objet')] ?? 'Autre';
$nom     = ligne('nom');
$prenom  = ligne('prenom');
$email   = filter_var(ligne('email'), FILTER_VALIDATE_EMAIL);
$message = champ('message', 5000);
if ($nom === '' || $prenom === '' || !$email || $message === '') fin(422, false);

$corps = "Objet : $objet\nNom : $nom\nPrénom : $prenom\nEntreprise : " . ligne('entreprise')
       . "\nFonction : " . ligne('fonction') . "\nEmail : $email\nTéléphone : " . ligne('tel') . "\n\n$message\n";
$entetes = [
    'From' => 'Site SynAppco <' . EXPEDITEUR . '>', 'Reply-To' => $email,
    'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=utf-8', 'Content-Transfer-Encoding' => 'base64',
];
$sujet = '=?UTF-8?B?' . base64_encode("Site web : $objet") . '?=';
$ok = mail(DESTINATAIRE, $sujet, chunk_split(base64_encode($corps)), $entetes, '-f' . EXPEDITEUR);
fin($ok ? 200 : 500, $ok);
