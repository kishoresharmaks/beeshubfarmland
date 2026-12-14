<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="en">
      <head>
        <title>XML Sitemap — Bees Hub Farmland</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <style type="text/css">
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #202820; background: #F7F4EB; margin: 0; padding: 32px 20px; }
          .wrap { max-width: 1180px; margin: 0 auto; background: #fff; border: 1px solid #E4E7E1; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(16,46,32,0.06); }
          .header { background: #173F2B; color: #fff; padding: 24px 28px; }
          .header h1 { margin: 0 0 6px; font-size: 22px; }
          .header p { margin: 0; font-size: 13px; color: #E8EFE6; }
          .table-wrap { overflow-x: auto; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th { text-align: left; background: #FBF9F4; color: #173F2B; padding: 12px 16px; border-bottom: 1px solid #E4E7E1; font-weight: 600; }
          td { padding: 10px 16px; border-bottom: 1px solid #F1F3EF; vertical-align: top; }
          tr:hover td { background: #FBF9F4; }
          a { color: #173F2B; text-decoration: none; word-break: break-all; }
          a:hover { text-decoration: underline; }
          .badge { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #E8EFE6; color: #173F2B; margin-right: 4px; }
          .muted { color: #6B756B; font-size: 12px; white-space: nowrap; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="header">
            <h1>Bees Hub Farmland — XML Sitemap</h1>
            <p>
              Contains <xsl:value-of select="count(sitemap:urlset/sitemap:url)"/> indexed URLs across India (en-IN) and Singapore (en-SG).
            </p>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Alternates (hreflang)</th>
                  <th>Priority</th>
                  <th>Change Freq</th>
                  <th>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="sitemap:urlset/sitemap:url">
                  <tr>
                    <td>
                      <a href="{sitemap:loc}">
                        <xsl:value-of select="sitemap:loc"/>
                      </a>
                    </td>
                    <td>
                      <xsl:for-each select="xhtml:link[@rel='alternate']">
                        <span class="badge">
                          <xsl:value-of select="@hreflang"/>
                        </span>
                      </xsl:for-each>
                    </td>
                    <td class="muted"><xsl:value-of select="sitemap:priority"/></td>
                    <td class="muted"><xsl:value-of select="sitemap:changefreq"/></td>
                    <td class="muted"><xsl:value-of select="substring(sitemap:lastmod, 1, 10)"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </div>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
