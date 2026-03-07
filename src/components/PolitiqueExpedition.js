import React from 'react';
import './PageLegale.css';

const PolitiqueExpedition = ({ onClose }) => {
  return (
    <div className="legale-overlay" onClick={onClose}>
      <div className="legale-modal" onClick={e => e.stopPropagation()}>
        <button className="legale-close" onClick={onClose}>✕</button>
        <div className="legale-content">
          <h1>Politique d'expédition</h1>

          <h2>Zone de livraison</h2>
          <p>Les livraisons sont actuellement effectuées en :</p>
          <ul>
            <li>Suisse</li>
            <li>Pays de l'Union européenne</li>
          </ul>
          <p>Pour toute autre destination, une demande préalable est nécessaire.</p>

          <h2>Délais de traitement</h2>
          <p>Chaque commande est préparée avec soin dans l'atelier.</p>
          <ul>
            <li>Délai d'envoi : 3 à 7 jours ouvrables après réception du paiement</li>
            <li>Les délais peuvent être prolongés en cas de circonstances exceptionnelles (jours fériés, absences, force majeure)</li>
          </ul>

          <h2>Transport et suivi</h2>
          <p>Les colis sont expédiés via :</p>
          <ul>
            <li><strong>Suisse :</strong> La Poste Suisse, en envoi suivi ou recommandé selon la valeur et le poids du colis.</li>
            <li><strong>Union européenne :</strong> Mondial Relay, en envoi suivi selon la valeur et le poids du colis.</li>
          </ul>
          <p>Une fois le colis expédié, un e-mail contenant le numéro de suivi est envoyé à l'acheteur.</p>
          <p>Conformément au droit suisse (art. 185 CO), les risques liés au transport sont transférés à l'acheteur au moment de la remise du colis au transporteur. Pline-studio décline toute responsabilité en cas de retard, perte, vol ou détérioration après la prise en charge par le transporteur.</p>

          <h2>Frais de port</h2>
          <p>Les frais d'expédition sont calculés automatiquement lors du paiement, en fonction du poids du colis, de la destination, et du mode de livraison choisi. Les frais incluent un emballage sécurisé conçu pour protéger les œuvres. Les éventuels droits de douane ou taxes locales applicables hors Suisse sont à la charge de l'acheteur.</p>

          <h2>Adresse de livraison</h2>
          <p>Le client est entièrement responsable des informations fournies lors de la commande. Pline-studio ne peut être tenu responsable en cas d'erreur d'adresse ou de colis retourné pour adresse incomplète ou incorrecte. Les frais de réexpédition seront à la charge du client.</p>

          <h2>Colis non réclamé ou refusé</h2>
          <p>Tout colis non réclamé (après avis de passage), refusé ou retourné à l'expéditeur sans demande préalable ne donnera lieu à aucun remboursement des frais de port. La commande pourra être renvoyée aux frais du client.</p>

          <h2>Colis endommagé</h2>
          <p>En cas de dommage à la réception :</p>
          <ul>
            <li>Signaler immédiatement le problème au transporteur</li>
            <li>Prendre des photos de l'emballage et de l'œuvre</li>
            <li>Contacter le vendeur dans un délai de 48 heures</li>
          </ul>

          <h2>Questions</h2>
          <p>Pour toutes questions concernant l'expédition ou le suivi de votre commande, écrivez à <a href="mailto:Plinestudio25@gmail.com">Plinestudio25@gmail.com</a>.</p>
        </div>
      </div>
    </div>
  );
};

export default PolitiqueExpedition;
