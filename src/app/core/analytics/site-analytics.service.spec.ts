import { DOCUMENT } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';

import { ANALYTICS_CONFIG_PATH } from '../../../shared/analytics';
import { SANAKA_ORIGIN, SanakaSeoService } from '../navigation/sanaka-seo.service';
import { GoogleAnalyticsTag } from './google-analytics-tag';
import { SiteAnalytics } from './site-analytics.service';

describe('SiteAnalytics configuration and lifetime', () => {
  const events = new Subject<NavigationEnd>();
  let service: SiteAnalytics;
  let http: HttpTestingController;
  let tagDocument: Document;
  let path: { path: string };

  beforeEach(() => {
    tagDocument = document.implementation.createHTMLDocument('Analytics isolado');
    const storage = new Map<string, string>();
    const storageEvents = new EventTarget();
    const commands: unknown[] = [];
    path = { path: 'posts' };
    const browser = {
      location: { hostname: 'sanaka.com.br', origin: SANAKA_ORIGIN },
      document: tagDocument,
      dataLayer: commands,
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
      addEventListener: storageEvents.addEventListener.bind(storageEvents),
      removeEventListener: storageEvents.removeEventListener.bind(storageEvents),
    };
    const route = {
      firstChild: null,
      routeConfig: path,
      data: { titleKey: 'app.title' },
      pathFromRoot: [{ routeConfig: path }],
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: DOCUMENT, useValue: { defaultView: browser, referrer: '' } },
        { provide: SanakaSeoService, useValue: { publicArticleLocation: () => null } },
        {
          provide: Router,
          useValue: {
            events,
            routerState: { snapshot: { root: route } },
            lastSuccessfulNavigation: () => ({ id: 1 }),
          },
        },
      ],
    });
    service = TestBed.inject(SiteAnalytics);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    expect(events.observed).toBe(false);
  });

  it('initializes once, measures after consent and follows navigation until destruction', () => {
    const pageView = vi.spyOn(GoogleAnalyticsTag.prototype, 'pageView');
    service.initialize();
    service.initialize();
    http.expectOne(ANALYTICS_CONFIG_PATH).flush({ measurementId: 'G-SANAKA' });
    expect(service.available()).toBe(true);
    expect(tagDocument.querySelector('script')).toBeNull();
    expect(events.observed).toBe(true);

    service.choose('granted');
    TestBed.tick();
    const script = tagDocument.querySelector('script');
    expect(script?.src).toContain('gtag/js?id=G-SANAKA');
    expect(pageView).not.toHaveBeenCalled();
    script?.dispatchEvent(new Event('load'));
    TestBed.tick();
    expect(pageView).toHaveBeenCalledExactlyOnceWith(`${SANAKA_ORIGIN}/posts`, '');

    events.next(new NavigationEnd(2, '/posts', '/posts'));
    TestBed.tick();
    expect(pageView).toHaveBeenCalledOnce();
    path.path = 'matrix';
    events.next(new NavigationEnd(3, '/matrix', '/matrix'));
    TestBed.tick();
    expect(pageView).toHaveBeenLastCalledWith(`${SANAKA_ORIGIN}/matrix`, `${SANAKA_ORIGIN}/posts`);

    service.choose('denied');
    expect(service.preference()).toBe('denied');
    TestBed.resetTestingModule();
    expect(events.observed).toBe(false);
  });

  it.each([null, { measurementId: 'invalid' }])(
    'leaves collection unavailable for invalid configuration %j',
    (config) => {
      service.initialize();
      http.expectOne(ANALYTICS_CONFIG_PATH).flush(config);
      expect(service.available()).toBe(false);
      expect(events.observed).toBe(false);
      expect(tagDocument.querySelector('script')).toBeNull();
    },
  );

  it('cancels a pending configuration request on destruction', () => {
    service.initialize();
    const pending = http.expectOne(ANALYTICS_CONFIG_PATH);
    TestBed.resetTestingModule();
    expect(pending.cancelled).toBe(true);
    expect(events.observed).toBe(false);
  });
});
