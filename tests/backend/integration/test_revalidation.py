import pytest

from blog.models import Blog

pytestmark = pytest.mark.integration

# Every endpoint the frontend reads.
URLS = [
    '/api/galaxy/',
    '/api/blogs/kyua-test/',
    '/api/about/',
    '/api/resume/work-experience/',
    '/api/resume/projects/',
    '/api/resume/education/',
    '/api/tech-stack/',
]


@pytest.mark.parametrize('url', URLS)
def test_responses_carry_an_etag_and_must_be_revalidated(api, seeded, url):
    res = api.get(url)
    assert res.status_code == 200
    assert res['ETag']
    assert res['Cache-Control'] == 'no-cache'


@pytest.mark.parametrize('url', URLS)
def test_an_unchanged_response_is_an_empty_304(api, seeded, url):
    etag = api.get(url)['ETag']
    res = api.get(url, HTTP_IF_NONE_MATCH=etag)
    assert res.status_code == 304
    assert res.content == b''


def test_an_etag_weakened_by_gzip_still_matches(api, seeded):
    # Nginx gzip turns "x" into W/"x", and that is what the browser sends back.
    etag = api.get('/api/galaxy/')['ETag']
    assert api.get('/api/galaxy/', HTTP_IF_NONE_MATCH=f'W/{etag}').status_code == 304


def test_changed_content_gets_a_new_etag(api, seeded):
    url = '/api/blogs/kyua-test/'
    etag = api.get(url)['ETag']
    Blog.objects.filter(slug='kyua-test').update(content='Edited.')
    res = api.get(url, HTTP_IF_NONE_MATCH=etag)
    assert res.status_code == 200
    assert res['ETag'] != etag


def test_admin_keeps_its_own_cache_rule(client, db):
    assert 'no-store' in client.get('/admin/login/')['Cache-Control']
