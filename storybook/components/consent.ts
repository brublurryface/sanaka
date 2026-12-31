import { Component } from '@angular/core';
import { AnalyticsConsent } from '../../src/app/shared/analytics-consent/analytics-consent';
@Component({
  selector: 'app-consent-settings',
  imports: [AnalyticsConsent],
  template: `<app-analytics-consent />`,
})
export class ConsentSettings {}
