import { KNOWN_GROUP_NAMES } from '../../constants';
import type {
  BrowserTab,
  ClassificationResult,
  Classifier,
  CustomRule,
} from '../../types';
import {
  domainToTitle,
  extractRegistrableDomain,
  matchesDomain,
} from '../../utils/domain';

export interface DomainClassifierOptions {
  ignoredDomains?: readonly string[];
  blockedDomains?: readonly string[];
  customRules?: readonly CustomRule[];
}

/** Deterministic eTLD+1 classifier used by the MVP grouping engine. */
export class DomainClassifier implements Classifier {
  readonly #options: DomainClassifierOptions;

  /** Creates a deterministic domain classifier with optional future-facing rules. */
  public constructor(options: DomainClassifierOptions = {}) {
    this.#options = options;
  }

  /** Classifies a tab by custom rule first, then by its registrable eTLD+1 domain. */
  public classify(tab: BrowserTab): ClassificationResult | null {
    const { hostname } = tab;
    if (hostname.length === 0 || this.#isExcluded(hostname)) {
      return null;
    }

    const customRule = this.#options.customRules?.find((rule) =>
      matchesDomain(hostname, rule.domain),
    );
    const domain = extractRegistrableDomain(hostname);
    if (domain === null) {
      // localhost / raw IP / internal host: there is no registrable eTLD+1, so a
      // matching custom rule is the only way to group it. This mirrors the
      // dashboard's localhost handling in newTabLogic.getGroupIdentity. Without
      // a rule there is nothing stable to key a group on.
      if (customRule === undefined) return null;
      const customTitle = customRule.groupName.trim();
      if (customTitle.length === 0) return null;
      return { domain: hostname, title: customTitle };
    }

    const customTitle = customRule?.groupName.trim();
    return {
      domain,
      title:
        customTitle !== undefined && customTitle.length > 0
          ? customTitle
          : (KNOWN_GROUP_NAMES[domain] ?? domainToTitle(domain)),
    };
  }

  #isExcluded(hostname: string): boolean {
    const exclusions = [
      ...(this.#options.ignoredDomains ?? []),
      ...(this.#options.blockedDomains ?? []),
    ];
    return exclusions.some((domain) => matchesDomain(hostname, domain));
  }
}
