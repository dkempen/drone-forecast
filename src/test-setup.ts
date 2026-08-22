import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import providers from './test-providers';

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
getTestBed().configureTestingModule({ providers });
