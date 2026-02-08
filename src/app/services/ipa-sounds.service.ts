import type { IpaSoundManifest } from '@app/models';
import type { Observable } from 'rxjs';

import { Injectable as injectable } from '@angular/core';
import { defer, from, shareReplay } from 'rxjs';

@injectable({ providedIn: 'root' })
export class IpaSoundsService {
  public readonly jillHouseManifest$: Observable<IpaSoundManifest> = defer(() =>
    from(IpaSoundsService.fetchManifest('sounds/ipa/jill_house/manifest.json')),
  ).pipe(shareReplay({ bufferSize: 1, refCount: false }));

  private static async fetchManifest(
    relativeUrl: string,
  ): Promise<IpaSoundManifest> {
    const url = new URL(relativeUrl, document.baseURI).toString();
    const response = await fetch(url, { cache: 'force-cache' });

    if (!response.ok) {
      throw new Error(
        `Failed to load IPA sound manifest: ${response.status} ${response.statusText}`,
      );
    }

    return (await response.json()) as IpaSoundManifest;
  }
}
