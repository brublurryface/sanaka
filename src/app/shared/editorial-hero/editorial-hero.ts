import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

interface EditorialArtwork {
  readonly src: string;
  readonly mobileSrc?: string | undefined;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

const defaultArtwork: EditorialArtwork = {
  src: '/images/editorial/constellation.webp',
  width: 2168,
  height: 725,
  alt: '',
};

@Component({
  selector: 'section[sanakaEditorialHero], header[sanakaEditorialHero]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'sanaka-atmosphere-hero',
    '[class.sanaka-atmosphere-hero--cinematic]': "variant() === 'cinematic'",
    '[class.sanaka-atmosphere-hero--default]': "variant() === 'default'",
    '[class.sanaka-atmosphere-hero--compact]': 'compact()',
  },
  templateUrl: './editorial-hero.html',
  styles: 'picture { display: contents; }',
})
export class EditorialHero {
  readonly image = input<EditorialArtwork | null>(null);
  readonly compact = input(false);
  protected readonly variant = computed(() => {
    if (this.compact()) return 'compact';
    return this.image() ? 'cinematic' : 'default';
  });
  protected readonly artwork = computed(() =>
    this.compact() ? null : (this.image() ?? defaultArtwork),
  );
}
