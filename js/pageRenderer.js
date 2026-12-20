import {
  PageRenderer as DefaultPageRenderer,
  HTML,
  PageTaxonList,
  TAXA_LIST_COLS,
} from "@ca-plant-list/ca-plant-list";

/**
 * @callback FnIncludeTaxon
 * @param {import("@ca-plant-list/ca-plant-list").Taxon} taxon
 * @return {boolean}
 *
 * @typedef {{
 * baseName: string;
 * label: string;
 * filter?: FnIncludeTaxon
 * }} ListData
 */

const LIST_SECTIONS = [
  { heading: "By Origin", prefix: "origin" },
  { heading: "By Taxonomy", prefix: "taxonomy" },
];
/** @type {Object<string,ListData>} */
const LISTS = {
  "origin-all": { baseName: "all", label: "All", filter: () => true },
  "origin-native": {
    baseName: "native",
    label: "Native",
    filter: (t) => t.getStatus() === "N",
  },
  "origin-introduced": {
    baseName: "introduced",
    label: "Introduced",
    filter: (t) => t.getStatus() !== "N",
  },
  "origin-calipc": {
    baseName: "calipc",
    label: "Cal-IPC ranked",
    filter: (t) => t.getCalIPCID() !== "",
  },
  "taxonomy-families": {
    baseName: "families",
    label: "Families",
  },
  "taxonomy-grasses": {
    baseName: "grasses",
    label: "Grasses",
    filter: (t) => t.getFamily().getName() === "Poaceae",
  },
  "taxonomy-ferns": {
    baseName: "ferns",
    label: "Ferns",
    filter: (t) => t.getFamily().getSectionName() === "Ferns",
  },
};

export class PageRenderer extends DefaultPageRenderer {
  /**
   * @param {import("@ca-plant-list/ca-plant-list").SiteGenerator} siteGenerator
   * @param {import('@ca-plant-list/ca-plant-list').Config} config
   * @param {import("@ca-plant-list/ca-plant-list").Taxa<import("@ca-plant-list/ca-plant-list").Taxon>} taxa
   */
  static renderAll(siteGenerator, config, taxa) {
    super.renderBasePages(siteGenerator, taxa);

    this.renderTaxaPages(siteGenerator, config, taxa);

    this.renderListIndex(siteGenerator, taxa);
  }

  /**
   * @param {import("@ca-plant-list/ca-plant-list").SiteGenerator} siteGenerator
   * @param {import("@ca-plant-list/ca-plant-list").Taxa<import("@ca-plant-list/ca-plant-list").Taxon>} taxa
   */
  static renderListIndex(siteGenerator, taxa) {
    let sectionHTML = "";

    for (const section of LIST_SECTIONS) {
      const entries = Object.entries(LISTS).filter(([k]) =>
        k.startsWith(`${section.prefix}-`),
      );

      const links = [];
      for (const entry of entries) {
        const listInfo = entry[1];
        const filter = listInfo.filter;
        if (filter) {
          const filteredTaxa = taxa.getTaxonList().filter((t) => filter(t));
          links.push(
            HTML.getLink(`./list_${listInfo.baseName}.html`, listInfo.label) +
              ` (${filteredTaxa.length})`,
          );
          const pageRenderer = new PageTaxonList(
            siteGenerator,
            listInfo.label,
            `list_${listInfo.baseName}`,
          );
          pageRenderer.render(filteredTaxa, [
            TAXA_LIST_COLS.SPECIES,
            TAXA_LIST_COLS.COMMON_NAME,
          ]);
        } else {
          links.push(
            HTML.getLink(`./list_${listInfo.baseName}.html`, listInfo.label),
          );
        }
      }

      sectionHTML += this.renderListSection(
        section.heading,
        HTML.wrap("ul", HTML.arrayToLI(links)),
      );
    }

    siteGenerator.writeTemplate(
      HTML.wrap("div", sectionHTML, "wrapper"),
      { title: "Plant Lists" },
      "index_lists.html",
    );
  }
}
