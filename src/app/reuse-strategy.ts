import { BaseRouteReuseStrategy } from '@angular/router';

export class CustomReuseStrategy extends BaseRouteReuseStrategy {
  public override shouldReuseRoute(): boolean {
    void this;
    return false;
  }
}
