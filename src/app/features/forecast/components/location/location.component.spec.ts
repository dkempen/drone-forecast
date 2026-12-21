import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationComponent } from './location.component';

describe('LocationComponent', () => {
  let component: LocationComponent;
  let fixture: ComponentFixture<LocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationComponent);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('closes when focus moves outside without stealing focus', async () => {
    const trigger = fixture.nativeElement.querySelector('.location-trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();

    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.location-search')).toBeNull();
    expect(document.activeElement).toBe(outside);

    outside.remove();
  });

  it('restores focus to the location trigger when Escape closes the picker', async () => {
    const trigger = fixture.nativeElement.querySelector('.location-trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const searchInput = fixture.nativeElement.querySelector('.location-search') as HTMLInputElement;
    expect(document.activeElement).toBe(searchInput);

    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    const restoredTrigger = fixture.nativeElement.querySelector('.location-trigger') as HTMLButtonElement;

    expect(restoredTrigger).not.toBeNull();
    expect(document.activeElement).toBe(restoredTrigger);
  });
});
