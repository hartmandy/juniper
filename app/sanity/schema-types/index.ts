import { home } from "./home";
import { animal } from "./animal";
import { wikiArticle } from "./wiki-article";
import { disclaimer } from "./disclaimer";
import { region } from "./region";

// Import all taxonomy schemas
import { kingdom } from "./taxonomy";
import { phylum } from "./taxonomy";
import { taxonomyClass } from "./taxonomy";
import { order } from "./taxonomy";
import { family } from "./taxonomy";
import { genus } from "./taxonomy";
export const schema = [
  // Singleton
  home,

  // Main content types
  wikiArticle,
  disclaimer,
  animal,

  // Taxonomy hierarchy (order matters for clarity in Studio)
  family,
  taxonomyClass,
  genus,
  order,
  phylum,
  kingdom,
  region,
];
