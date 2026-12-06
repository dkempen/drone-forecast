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

  it('stays open when clicking inside the dropdown and closes when clicking outside', () => {
    const trigger = fixture.nativeElement.querySelector('.location-trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelector('#location-options') as HTMLElement;
    options.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.location-search')).not.toBeNull();

    const outsideTarget = document.createElement('div');
    document.body.appendChild(outsideTarget);
    outsideTarget.click();
    outsideTarget.remove();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.location-search')).toBeNull();
  });
});
