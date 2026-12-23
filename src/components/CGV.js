import React from 'react';
import PageLegale from './PageLegale';

const CGV = ({ onClose }) => {
  return (
    <PageLegale title="Conditions Générales de Vente" onClose={onClose}>
      <h3>1. Vendeur</h3>
      <p>
        Pauline Colucci<br />
        Lausanne, Suisse<br />
        <a href="mailto:Plinestudio25@gmail.com">Plinestudio25@gmail.com</a>
      </p>
      <p>Le vendeur agit en tant que particulier, dans le cadre de ventes occasionnelles de créations artistiques personnelles.</p>

      <h3>2. Objet</h3>
      <p>Les présentes CGV régissent la vente occasionnelle d'œuvres artistiques originales réalisées par le vendeur (peintures, dessins, œuvres sur toile, etc.). Chaque œuvre est unique, faite à la main, et décrite de manière aussi fidèle que possible sur le site.</p>

      <h3>3. Caractéristiques des œuvres</h3>
      <p>Les œuvres proposées sont des pièces originales, signées (le cas échéant), et peuvent présenter de légères variations de couleur ou de texture par rapport aux images affichées à l'écran, celles-ci n'ayant pas de valeur contractuelle.</p>

      <h3>4. Prix</h3>
      <p>Les prix sont indiqués en francs suisses (CHF), nets, sans TVA. Le vendeur n'est pas assujetti à la TVA conformément à l'art. 10 de la Loi fédérale sur la TVA (LTVA). Les frais de livraison sont indiqués séparément et à la charge de l'acheteur, sauf mention contraire.</p>

      <h3>5. Commande</h3>
      <p>Les œuvres peuvent être commandées via le site internet du vendeur. L'acheteur sélectionne l'œuvre souhaitée et procède au paiement via la plateforme sécurisée Stripe.</p>
      <p>La commande est considérée comme ferme et définitive uniquement après validation du paiement et confirmation de la transaction par Stripe. Le vendeur se réserve le droit de refuser une commande en cas de problème de paiement ou de litige antérieur. Un e-mail de confirmation est adressé à l'acheteur après validation.</p>

      <h3>6. Modalités de paiement</h3>
      <p>Le paiement s'effectue en francs suisses (CHF) via la plateforme sécurisée Stripe. Les moyens de paiement acceptés peuvent inclure les cartes de crédit et de débit, et autres moyens proposés par Stripe. Le paiement est exigible en totalité au moment de la commande. Le vendeur n'a pas accès aux données bancaires de l'acheteur. Aucune œuvre ne sera expédiée avant réception du paiement complet.</p>

      <h3>7. Livraison</h3>
      <p>La livraison est effectuée à l'adresse indiquée lors de la commande, dans un délai raisonnable après confirmation du paiement. Les frais de livraison sont à la charge de l'acheteur. L'œuvre est emballée avec soin pour assurer sa protection durant le transport.</p>
      <p>Conformément au droit suisse (art. 185 CO), les risques sont transférés à l'acheteur au moment de la remise de l'œuvre au transporteur. En cas de dommage, l'acheteur doit le signaler immédiatement au transporteur et informer le vendeur dans un délai de 48 heures après réception, photos à l'appui.</p>

      <h3>8. Droit de retour / rétractation</h3>
      <p>Compte tenu du caractère occasionnel de la vente et de la nature des œuvres originales, aucun droit de retour ou d'échange n'est accordé, sauf en cas de dommage avéré lors du transport. Toute réclamation doit être signalée dans un délai de 48 heures après réception.</p>

      <h3>9. Responsabilité</h3>
      <p>La responsabilité du vendeur est limitée au montant de la vente. Aucune responsabilité ne pourra être engagée pour des dommages indirects ou immatériels.</p>

      <h3>10. Droits d'auteur</h3>
      <p>L'achat d'une œuvre n'entraîne aucun transfert des droits d'auteur. Toute reproduction, diffusion ou exploitation de l'œuvre sans autorisation écrite du vendeur est interdite.</p>

      <h3>11. Droit applicable et for juridique</h3>
      <p>Les présentes CGV sont soumises au droit suisse. En cas de litige, le for juridique est celui du domicile du vendeur, sous réserve des dispositions légales impératives.</p>

      <h3>12. Acceptation des CGV</h3>
      <p>L'acheteur reconnaît avoir pris connaissance des présentes CGV et les accepter avant toute commande.</p>
    </PageLegale>
  );
};

export default CGV;
