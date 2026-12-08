FROM nginx:1.27-alpine

# Configuração própria (gzip + cache + proxy do webhook)
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/templates/site.conf.template

# Token do webhook do CRM Fonil Group (pode ser sobrescrito pela variável de ambiente FONIL_WEBHOOK_TOKEN no painel)
ENV FONIL_WEBHOOK_TOKEN=REMOVIDO

# Arquivos do site
COPY index.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
