def revalidate(get_response):
    """Browsers may keep a response but must check it is current before reusing it.

    With ConditionalGetMiddleware's ETag, an unchanged response comes back as an empty 304.
    Responses with their own Cache-Control (e.g. admin's never_cache) are left alone.
    """

    def middleware(request):
        response = get_response(request)
        response.setdefault('Cache-Control', 'no-cache')
        return response

    return middleware
