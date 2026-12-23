import React from 'react';
import PageLegale from './PageLegale';

const MentionsLegales = ({ onClose }) => {
  return (
    <PageLegale title="Mentions légales" onClose={onClose}>
      <p>Conformément à l'article 3, alinéa 1, lettre s de la Loi fédérale contre la concurrence déloyale (LCD) et aux dispositions applicables au commerce électronique en Suisse, vous trouverez ci-dessous les informations légales relatives au site Pline-studio.</p>

      <h3>Propriété</h3>
      <p>
        Pauline Colucci<br />
        Lausanne, Suisse<br />
        <a href="mailto:Plinestudio25@gmail.com">Plinestudio25@gmail.com</a>
      </p>
      <p>Le site est édité par une personne privée dans le cadre de la présentation et de la vente occasionnelle de créations artistiques originales.</p>

      <h3>Statut</h3>
      <p>Le vendeur agit en tant que particulier. Les ventes réalisées via ce site ont un caractère occasionnel.</p>

      <h3>Responsabilité du contenu</h3>
      <p>Le contenu de ce site, comprenant les textes et images qui le composent, sont la propriété de madame Pauline Colucci. Toute reproduction, même partielle est strictement interdite et constitue un acte de contrefaçon sanctionné pénalement.</p>

      <h3>Droits d'auteur</h3>
      <p>Tous les droits de propriété intellectuelle et industrielle (droits d'auteur, brevets, marques), dont en particulier les droits d'exploitation, les droits de reproduction et d'extraction sur tout support, de tout ou partie des données, fichiers et tous éléments figurant dans les pages web de ce site, ainsi que les droits de représentation et droits de reproduction sur tout support, de tout ou partie du site lui-même, les droits de modification, d'adaptation ou de traduction, sont réservés exclusivement à Madame Pauline Colucci.</p>
      <p>La reproduction partielle ou intégrale des éléments précités est formellement interdite sans l'accord écrit et préalable de Pauline Colucci et constitue un acte de contrefaçon sanctionné pénalement.</p>

      <h3>Hébergement du site</h3>
      <p>
        Hébergeur : Render Services, Inc.<br />
        Adresse : 525 Brannan Street, Suite 300, San Francisco, CA 94107, États-Unis<br />
        Site web : https://render.com
      </p>

      <h3>Création</h3>
      <p>Zian Colucci – https://github.com/Lootchy</p>

      <h3>Liens extérieurs</h3>
      <p>Le présent site contient des liens qui renvoient vers d'autres sites Internet. Le site Pline-studio n'est en aucun cas responsable du contenu de ces sites.</p>

      <h3>Confidentialité</h3>
      <p>Les données personnelles collectées via ce site sont traitées de manière confidentielle et conformément à la nLPD (nouvelle Loi sur la Protection des Données – Suisse, entrée en vigueur en 2023). Aucune donnée n'est vendue ou cédée à des tiers.</p>
      <p>Les articles de ce site peuvent inclure des contenus intégrés depuis d'autres sites. Ces sites web pourraient collecter des données vous concernant, utiliser des cookies ou embarquer des outils de suivi tiers.</p>

      <h3>Droit applicable</h3>
      <p>Les présentes mentions légales sont soumises au droit suisse. En cas de litige, une tentative de résolution à l'amiable sera privilégiée. À défaut, les tribunaux compétents sont ceux du canton de Vaud, Suisse.</p>
    </PageLegale>
  );
};

export default MentionsLegales;
