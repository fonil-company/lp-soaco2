FROM nginx:1.27-alpine

# Configuração própria (gzip + cache + proxy do CRM).
# Vai como template: o Nginx troca ${CRM_WEBHOOK_TOKEN} pela variável de ambiente ao iniciar.
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx/site.conf.template /etc/nginx/templates/site.conf.template

# Autoridades certificadoras: o Nginx valida o certificado HTTPS dos CRMs
RUN apk add --no-cache ca-certificates

# Arquivos do site
COPY index.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
