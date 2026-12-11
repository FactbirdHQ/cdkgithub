import { Construct } from 'constructs';

import type {
  AllowedActions,
  AllowedActionsConfig,
  DefaultWorkflowPermissions,
  EnabledRepositories,
} from '../synth/governance.ts';

export interface ActionsPolicyProps {
  /** Which repositories may run Actions at all. */
  readonly enabledRepositories?: EnabledRepositories;

  /**
   * Repository names allowed to run Actions. Only read when
   * `enabledRepositories` is `selected`; the names are resolved to repository
   * ids at apply time.
   */
  readonly selectedRepositories?: string[];

  /** Which actions and reusable workflows those repositories may run. */
  readonly allowedActions?: AllowedActions;

  /** The allowlist itself. Only read when `allowedActions` is `selected`. */
  readonly allowedActionsConfig?: AllowedActionsConfig;

  /**
   * Default `GITHUB_TOKEN` permissions for workflow runs. `read` is the setting
   * most orgs want: workflows that need to write ask for it in the workflow file.
   */
  readonly defaultWorkflowPermissions?: DefaultWorkflowPermissions;

  /** Whether workflow runs may approve pull requests. */
  readonly canApprovePullRequestReviews?: boolean;

  /**
   * Days GitHub keeps checks, workflow runs, commit statuses, artifacts and
   * logs, including the checks and statuses of third-party apps. An expired
   * check counts as never reported, so a required status check on a pull
   * request older than this goes back to "Expected" until a new run reports
   * it. The enterprise caps the value.
   */
  readonly retentionDays?: number;
}

/**
 * The organization's GitHub Actions policy.
 *
 * One per organization; a second instance is a synthesis error. Fields left
 * undefined stay under whatever the org has configured today.
 *
 * ```ts
 * new ActionsPolicy(org, 'actions', {
 *   allowedActions: 'selected',
 *   allowedActionsConfig: {
 *     githubOwnedAllowed: true,
 *     verifiedAllowed: false,
 *     patternsAllowed: ['factbird/*'],
 *   },
 *   defaultWorkflowPermissions: 'read',
 *   canApprovePullRequestReviews: false,
 *   retentionDays: 30,
 * });
 * ```
 */
export class ActionsPolicy extends Construct {
  public readonly props: ActionsPolicyProps;

  constructor(scope: Construct, id: string, props: ActionsPolicyProps) {
    super(scope, id);
    const { retentionDays } = props;
    if (retentionDays !== undefined && !(Number.isInteger(retentionDays) && retentionDays >= 1)) {
      throw new Error(`ActionsPolicy "${id}": retentionDays must be a positive integer, got ${retentionDays}.`);
    }
    this.props = props;
  }
}
